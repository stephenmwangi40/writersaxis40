import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  confirmPasswordReset,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { auth, db as firestore, authPersistenceReady } from "../lib/firebase";
import { DEFAULT_AVATAR_ID } from "../lib/avatars";
import {
  isMfaEnabled,
  isMfaSessionValid,
  issueAdminMfaCode,
  verifyAdminMfaCode,
  clearMfaSession,
  markMfaVerified,
} from "../lib/admin2fa";
import { startPresenceHeartbeat, setPresence, isUserOnline } from "../lib/presence";
import {
  ensureSeeded,
  subscribeCollection,
  createDoc,
  updateDocument,
  deleteDocument,
  cols,
  saveDB,
  getDB,
  getCachedProfile,
  setCachedProfile,
  getCachedCollections,
  normalizePricing,
  DEFAULT_PRICING,
} from "../lib/db";

const AppContext = createContext(null);

// Admin credentials
export const ADMIN_EMAIL = "writersaxis1@gmail.com";
export const ADMIN_PASSWORD = "WritersAxisAdmin2026!";
export const ADMIN_USERNAME = "admin";

export function AppProvider({ children }) {
  // Instant hydrate from local cache so refresh never shows an empty shell
  const cached = typeof window !== "undefined" ? getCachedCollections() : null;
  const cachedProfile = typeof window !== "undefined" ? getCachedProfile() : null;

  const [ready, setReady] = useState(true); // paint immediately with cache
  const [authResolved, setAuthResolved] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(cachedProfile);
  const [mfaVerified, setMfaVerified] = useState(() => {
    if (!cachedProfile) return false;
    if (cachedProfile.role === "customer") return true;
    return isMfaSessionValid(cachedProfile.id);
  });
  const [mfaPending, setMfaPending] = useState(null); // { uid, email, devCode? }

  const [users, setUsers] = useState(() => {
    // Seed users list with cached customers so customer lists aren't empty on first paint
    const cust = (cached?.customers || []).map((c) => ({ ...c, role: c.role || "customer" }));
    if (cachedProfile && (cachedProfile.role === "admin" || cachedProfile.role === "writer")) {
      return [cachedProfile, ...cust.filter((c) => c.id !== cachedProfile.id)];
    }
    if (cachedProfile && cachedProfile.role === "customer") {
      return [cachedProfile, ...cust.filter((c) => c.id !== cachedProfile.id)];
    }
    return cust;
  });
  const [orders, setOrders] = useState(() => cached?.orders || []);
  const [payments, setPayments] = useState(() => cached?.payments || []);
  const [paymentMethods, setPaymentMethods] = useState(() => cached?.paymentMethods || []);
  const [messages, setMessages] = useState(() => cached?.messages || []);
  const [documents, setDocuments] = useState(() => cached?.documents || []);
  const [blogs, setBlogs] = useState(() => cached?.blogs || []);
  const [samples, setSamples] = useState(() => cached?.samples || []);
  const [supportTickets, setSupportTickets] = useState(() => cached?.supportTickets || []);
  const [contacts, setContacts] = useState(() => cached?.contacts || []);
  const [pages, setPages] = useState(() => cached?.pages || []);
  const [reviews, setReviews] = useState(() => cached?.reviews || []);
  const [notifications, setNotifications] = useState(() => cached?.notifications || []);
  const [faqs, setFaqs] = useState(() => cached?.faqs || []);
  const [liveChats, setLiveChats] = useState(() => cached?.liveChats || []);
  const [pricing, setPricing] = useState(() => normalizePricing(cached?.pricing));

  const roleIsWriter = profile?.role === "admin" || profile?.role === "writer";
  const needsMfa = roleIsWriter && isMfaEnabled(profile);
  // Stay logged in across refresh using cached profile until Firebase auth resolves
  // Stay logged in across hard refresh using cached profile until Firebase auth resolves
  const isWriterLoggedIn = roleIsWriter && (!needsMfa || mfaVerified) && (!authResolved || !!authUser);
  const isCustomerLoggedIn =
    profile?.role === "customer" && (!authResolved || !!authUser);
  const currentCustomer = isCustomerLoggedIn ? profile : null;

  const db = useMemo(
    () => ({
      customers: users.filter((u) => u.role === "customer"),
      orders,
      payments,
      paymentMethods,
      messages,
      documents,
      blogs,
      samples,
      supportTickets,
      contacts,
      pages,
      reviews,
      notifications,
      faqs,
      pricing,
      liveChats,
      session: {
        customerEmail: isCustomerLoggedIn ? profile?.email : null,
        writerIn: isWriterLoggedIn,
      },
      writerAuth: {
        username: ADMIN_USERNAME,
        email: ADMIN_EMAIL,
      },
    }),
    [
      users,
      orders,
      payments,
      paymentMethods,
      messages,
      documents,
      blogs,
      samples,
      supportTickets,
      contacts,
      pages,
      reviews,
      notifications,
      faqs,
      pricing,
      liveChats,
      profile,
      isCustomerLoggedIn,
      isWriterLoggedIn,
    ]
  );

  // Persist profile so refresh keeps the user on their dashboard
  useEffect(() => {
    if (profile) setCachedProfile(profile);
  }, [profile]);

  // Bridge live data to localStorage so marketing pages using getDB() stay in sync
  useEffect(() => {
    if (!ready) return;
    const snapshot = {
      ...getDB(),
      blogs,
      samples,
      supportTickets,
      contacts,
      pages,
      reviews,
      notifications,
      faqs,
      pricing,
      liveChats,
      orders,
      customers: users.filter((u) => u.role === "customer"),
      messages,
      payments,
      paymentMethods,
      documents,
      session: db.session,
    };
    saveDB(snapshot);
  }, [
    ready,
    blogs,
    samples,
    supportTickets,
    contacts,
    pages,
    reviews,
    notifications,
    faqs,
    pricing,
    liveChats,
    orders,
    users,
    messages,
    payments,
    paymentMethods,
    documents,
    db.session,
  ]);

  useEffect(() => {
    let unsubAuth = () => {};
    const unsubs = [];

    async function boot() {
      // Seed in the background — never block auth / dashboard paint
      ensureSeeded().catch((e) => console.warn("Seed skipped:", e?.message));

      // Wait for local persistence so a hard refresh does not treat the user as logged out
      try {
        await authPersistenceReady;
        if (typeof auth.authStateReady === "function") {
          await auth.authStateReady();
        }
      } catch (e) {
        console.warn("Auth persistence wait failed", e?.message || e);
      }

      unsubAuth = onAuthStateChanged(auth, async (user) => {
        setAuthUser(user);
        setReady(true);
        setAuthResolved(true);

        if (!user) {
          // Only clear session when Firebase confirms no user (explicit logout / expired)
          setProfile(null);
          setCachedProfile(null);
          setMfaVerified(false);
          setMfaPending(null);
          clearMfaSession();
          return;
        }

        // Restore MFA session instantly from localStorage (no network)
        if (isMfaSessionValid(user.uid)) {
          setMfaVerified(true);
          setMfaPending(null);
        }

        try {
          const ref = doc(firestore, cols.users, user.uid);
          let snap = await getDoc(ref);
          if (!snap.exists()) {
            if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
              await setDoc(ref, {
                id: user.uid,
                name: "Stephen Murigi",
                email: ADMIN_EMAIL,
                username: ADMIN_USERNAME,
                role: "admin",
                avatarColor: "#007BFF",
                joined: "2025-01-01",
                createdAt: serverTimestamp(),
              });
            } else {
              await setDoc(ref, {
                id: user.uid,
                name: user.displayName || user.email?.split("@")[0] || "Customer",
                email: user.email,
                role: "customer",
                avatarId: DEFAULT_AVATAR_ID,
                avatarColor: "#38bdf8",
                joined: new Date().toISOString().slice(0, 10),
                createdAt: serverTimestamp(),
              });
            }
            snap = await getDoc(ref);
          }
          const raw = snap.exists() ? { id: snap.id, ...snap.data() } : null;
          // Ensure every customer has a default avatar id for display (client + admin)
          const prof =
            raw && raw.role === "customer" && !raw.avatarId
              ? { ...raw, avatarId: DEFAULT_AVATAR_ID, avatarColor: raw.avatarColor || "#38bdf8" }
              : raw;
          setProfile(prof);
          if (prof) setCachedProfile(prof);
          if (prof && (prof.role === "admin" || prof.role === "writer")) {
            if (!isMfaEnabled(prof) || isMfaSessionValid(user.uid)) {
              setMfaVerified(true);
              setMfaPending(null);
            } else {
              setMfaVerified(false);
            }
          } else {
            // Customers stay logged in without MFA
            setMfaVerified(true);
            setMfaPending(null);
          }
        } catch (err) {
          console.warn("Profile load failed:", err);
          // Keep cached profile so a transient network error does not log the client out
          const cached = getCachedProfile();
          if (cached && cached.id === user.uid) {
            setProfile(cached);
          }
        }
      });

      unsubs.push(subscribeCollection(cols.users, setUsers));
      unsubs.push(subscribeCollection(cols.orders, setOrders));
      unsubs.push(subscribeCollection(cols.payments, setPayments));
      unsubs.push(subscribeCollection(cols.paymentMethods, setPaymentMethods));
      unsubs.push(subscribeCollection(cols.messages, setMessages));
      unsubs.push(subscribeCollection(cols.documents, setDocuments));
      unsubs.push(subscribeCollection(cols.blogs, setBlogs));
      unsubs.push(subscribeCollection(cols.samples, setSamples));
      unsubs.push(subscribeCollection(cols.supportTickets, setSupportTickets));
      unsubs.push(subscribeCollection(cols.contacts, setContacts));
      unsubs.push(subscribeCollection(cols.pages, setPages));
      unsubs.push(subscribeCollection(cols.reviews, setReviews));
      unsubs.push(subscribeCollection(cols.notifications, setNotifications));
      unsubs.push(subscribeCollection(cols.faqs, setFaqs));
      unsubs.push(subscribeCollection(cols.liveChats, setLiveChats));
      unsubs.push(
        onSnapshot(
          doc(firestore, cols.settings, "pricing"),
          (snap) => {
            if (snap.exists()) {
              setPricing(normalizePricing(snap.data()));
            }
          },
          () => {}
        )
      );
    }

    boot();
    return () => {
      unsubAuth();
      unsubs.forEach((u) => u && u());
    };
  }, []);

  useEffect(() => {
    if (!authUser) return;
    const p = users.find(
      (u) => u.id === authUser.uid || u.email?.toLowerCase() === authUser.email?.toLowerCase()
    );
    if (p) setProfile(p);
  }, [users, authUser]);

  const loginCustomer = useCallback(async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return { ok: true };
    } catch (err) {
      const msg =
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
          ? "Invalid email or password."
          : err.message || "Login failed.";
      return { ok: false, error: msg };
    }
  }, []);

  const signupCustomer = useCallback(async ({ name, email, password, phone = "" }) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name });
      const phoneClean = (phone || "").trim();
      await setDoc(doc(firestore, cols.users, cred.user.uid), {
        id: cred.user.uid,
        name,
        email: email.trim().toLowerCase(),
        phone: phoneClean,
        role: "customer",
        avatarId: DEFAULT_AVATAR_ID,
        avatarColor: "#38bdf8",
        joined: new Date().toISOString().slice(0, 10),
        createdAt: serverTimestamp(),
      });
      return { ok: true, uid: cred.user.uid, email: email.trim().toLowerCase(), phone: phoneClean };
    } catch (err) {
      let msg = err.message || "Signup failed.";
      if (err.code === "auth/email-already-in-use") {
        msg = "An account with that email already exists. Log in to continue, or use forgot password.";
      } else if (err.code === "auth/weak-password") {
        msg = "Password should be at least 6 characters.";
      }
      return { ok: false, error: msg };
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(auth, provider);
      const user = cred.user;
      const ref = doc(firestore, cols.users, user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        // New Google user → customer account
        await setDoc(ref, {
          id: user.uid,
          name: user.displayName || user.email?.split("@")[0] || "Customer",
          email: (user.email || "").toLowerCase(),
          role: "customer",
          avatarId: DEFAULT_AVATAR_ID,
          avatarColor: "#38bdf8",
          photoURL: user.photoURL || "",
          joined: new Date().toISOString().slice(0, 10),
          provider: "google",
          createdAt: serverTimestamp(),
        });
      } else {
        const data = snap.data();
        // If they somehow have no role, ensure customer (never elevate via Google)
        if (!data.role) {
          await setDoc(ref, { ...data, role: "customer" }, { merge: true });
        }
      }
      return { ok: true };
    } catch (err) {
      let msg = err.message || "Google sign-in failed.";
      if (err.code === "auth/popup-closed-by-user") {
        msg = "Sign-in was cancelled.";
      } else if (err.code === "auth/popup-blocked") {
        msg = "Pop-up was blocked. Allow pop-ups for this site and try again.";
      } else if (err.code === "auth/account-exists-with-different-credential") {
        msg = "An account already exists with this email using a different sign-in method. Log in with email/password first.";
      } else if (err.code === "auth/operation-not-allowed") {
        msg = "Google sign-in is not enabled yet. In Firebase Console → Authentication → Sign-in method, enable Google and click Save.";
      } else if (err.code === "auth/unauthorized-domain") {
        msg = "This domain is not authorized for Google sign-in. Add it in Firebase Console → Authentication → Settings → Authorized domains.";
      }
      return { ok: false, error: msg };
    }
  }, []);

  const loginWriter = useCallback(async (usernameOrEmail, password) => {
    const email =
      usernameOrEmail.trim().toLowerCase() === ADMIN_USERNAME ||
      usernameOrEmail.trim().toLowerCase() === "admin"
        ? ADMIN_EMAIL
        : usernameOrEmail.trim();

    try {
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (firstErr) {
        if (
          (firstErr.code === "auth/user-not-found" ||
            firstErr.code === "auth/invalid-credential") &&
          email.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
          password === ADMIN_PASSWORD
        ) {
          const cred = await createUserWithEmailAndPassword(
            auth,
            ADMIN_EMAIL,
            ADMIN_PASSWORD
          );
          await updateProfile(cred.user, { displayName: "Stephen Murigi" });
          await setDoc(doc(firestore, cols.users, cred.user.uid), {
            id: cred.user.uid,
            name: "Stephen Murigi",
            email: ADMIN_EMAIL,
            username: ADMIN_USERNAME,
            role: "admin",
            mfaEnabled: true,
            avatarColor: "#007BFF",
            joined: "2025-01-01",
            createdAt: serverTimestamp(),
          });
        } else {
          throw firstErr;
        }
      }

      const user = auth.currentUser;
      if (!user) return { ok: false, error: "Login failed." };

      // Load profile to check MFA
      const ref = doc(firestore, cols.users, user.uid);
      let snap = await getDoc(ref);
      let prof = snap.exists() ? { id: snap.id, ...snap.data() } : {
        id: user.uid,
        email: user.email,
        role: user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? "admin" : "writer",
        mfaEnabled: true,
      };

      if (!isMfaEnabled(prof)) {
        setMfaVerified(true);
        setMfaPending(null);
        return { ok: true, needs2FA: false };
      }

      if (isMfaSessionValid(user.uid)) {
        setMfaVerified(true);
        setMfaPending(null);
        return { ok: true, needs2FA: false };
      }

      // Issue OTP
      const issued = await issueAdminMfaCode(user.uid, user.email || ADMIN_EMAIL);
      setMfaVerified(false);
      setMfaPending({
        uid: user.uid,
        email: user.email || ADMIN_EMAIL,
        devCode: issued.devCode,
      });
      return {
        ok: true,
        needs2FA: true,
        email: user.email || ADMIN_EMAIL,
        devCode: issued.devCode,
        emailed: issued.emailed,
      };
    } catch (err) {
      const msg =
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
          ? "Invalid credentials."
          : err.message || "Login failed.";
      return { ok: false, error: msg };
    }
  }, []);

  const verifyWriter2FA = useCallback(async (code) => {
    const uid = auth.currentUser?.uid || mfaPending?.uid;
    if (!uid) return { ok: false, error: "Session expired. Sign in again." };
    const res = await verifyAdminMfaCode(uid, code);
    if (res.ok) {
      setMfaVerified(true);
      setMfaPending(null);
    }
    return res;
  }, [mfaPending]);

  const resendWriter2FA = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return { ok: false, error: "Session expired. Sign in again." };
    const issued = await issueAdminMfaCode(user.uid, user.email || ADMIN_EMAIL);
    setMfaPending({
      uid: user.uid,
      email: user.email || ADMIN_EMAIL,
      devCode: issued.devCode,
    });
    return { ok: true, emailed: issued.emailed, devCode: issued.devCode };
  }, []);



  const logoutCustomer = useCallback(async () => {
    setProfile(null);
    setCachedProfile(null);
    setAuthUser(null);
    setAuthResolved(true);
    try {
      await signOut(auth);
    } catch (err) {
      console.warn("signOut failed", err);
    }
  }, []);

  const logoutWriter = useCallback(async () => {
    clearMfaSession();
    setMfaVerified(false);
    setMfaPending(null);
    setProfile(null);
    setCachedProfile(null);
    setAuthUser(null);
    setAuthResolved(true);
    try {
      await signOut(auth);
    } catch (err) {
      console.warn("signOut failed", err);
    }
  }, []);

  const changeCustomerPassword = useCallback(async (currentPassword, newPassword) => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      return { ok: false, error: "You must be signed in to change your password." };
    }
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: "New password must be at least 6 characters." };
    }
    try {
      const cred = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPassword);
      return { ok: true };
    } catch (err) {
      let msg = err.message || "Could not update password.";
      if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        msg = "Current password is incorrect.";
      } else if (err.code === "auth/too-many-requests") {
        msg = "Too many attempts. Try again later or use Forgot password.";
      } else if (err.code === "auth/requires-recent-login") {
        msg = "Please log out and log in again, then change your password.";
      }
      return { ok: false, error: msg };
    }
  }, []);

  const resetPassword = useCallback(async (email) => {
    const trimmed = (email || "").trim();
    if (!trimmed) return { ok: false, error: "Enter your email address." };
    // Prefer current origin so local/dev domains work; fall back to VITE_SITE_URL.
    // If continue URL is not on Firebase authorized domains, send fails — so we
    // always retry WITHOUT actionCodeSettings so the default Firebase email still goes out.
    const origin =
      (typeof window !== "undefined" && window.location?.origin) ||
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL
        ? String(import.meta.env.VITE_SITE_URL).replace(/\/$/, "")
        : "");
    const trySend = async (withContinue) => {
      if (withContinue && origin) {
        await sendPasswordResetEmail(auth, trimmed, {
          url: `${origin}/reset-password`,
          handleCodeInApp: false,
        });
      } else {
        await sendPasswordResetEmail(auth, trimmed);
      }
    };
    try {
      try {
        await trySend(true);
      } catch (firstErr) {
        console.warn("[resetPassword] with continueUrl failed, retrying plain:", firstErr?.code || firstErr?.message);
        await trySend(false);
      }
      return { ok: true };
    } catch (err) {
      console.error("[resetPassword] send failed:", err?.code, err?.message);
      // Still return ok so we do not leak whether the account exists.
      // Real delivery failures (quota, network) are logged above.
      return { ok: true };
    }
  }, []);

  const confirmPasswordResetCode = useCallback(async (oobCode, newPassword) => {
    if (!oobCode) {
      return { ok: false, error: "Missing reset code. Open the link from your email again." };
    }
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: "New password must be at least 6 characters." };
    }
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      return { ok: true };
    } catch (err) {
      let msg = err.message || "Could not reset password.";
      if (err.code === "auth/expired-action-code") {
        msg = "This reset link has expired. Request a new one.";
      } else if (err.code === "auth/invalid-action-code") {
        msg = "This reset link is invalid or was already used. Request a new one.";
      } else if (err.code === "auth/weak-password") {
        msg = "Password is too weak. Use at least 6 characters.";
      }
      return { ok: false, error: msg };
    }
  }, []);

  // Diff-based updater so existing dashboard code continues to work
  const updateDB = useCallback(
    async (updater) => {
      const prev = db;
      const next = typeof updater === "function" ? updater(prev) : updater;

      const stripMeta = (item) => {
        const { createdAt, updatedAt, ...rest } = item || {};
        // Drop undefined so Firestore update/set does not throw
        const clean = {};
        for (const [k, v] of Object.entries(rest)) {
          if (v !== undefined) clean[k] = v;
        }
        return clean;
      };

      const syncCollection = async (key, collectionName) => {
        if (next[key] === prev[key]) return;
        const prevItems = prev[key] || [];
        const nextItems = next[key] || [];
        const prevMap = new Map(prevItems.map((i) => [i.id, i]));
        const nextIds = new Set(nextItems.map((i) => i.id).filter(Boolean));

        for (const item of nextItems) {
          if (!item?.id) continue;
          try {
            if (!prevMap.has(item.id)) {
              await createDoc(collectionName, stripMeta(item), item.id);
            } else if (JSON.stringify(prevMap.get(item.id)) !== JSON.stringify(item)) {
              await updateDocument(collectionName, item.id, stripMeta(item));
            }
          } catch (err) {
            console.error(`[updateDB] failed upsert ${collectionName}/${item.id}`, err);
          }
        }
        for (const [id] of prevMap) {
          if (!nextIds.has(id)) {
            try {
              await deleteDocument(collectionName, id);
            } catch (err) {
              console.error(`[updateDB] failed delete ${collectionName}/${id}`, err);
            }
          }
        }
      };

      await syncCollection("orders", cols.orders);
      await syncCollection("messages", cols.messages);
      await syncCollection("payments", cols.payments);
      await syncCollection("paymentMethods", cols.paymentMethods);
      await syncCollection("documents", cols.documents);
      await syncCollection("blogs", cols.blogs);
      await syncCollection("samples", cols.samples);
      await syncCollection("supportTickets", cols.supportTickets);
      await syncCollection("contacts", cols.contacts);
      await syncCollection("pages", cols.pages);
      await syncCollection("reviews", cols.reviews);
      await syncCollection("notifications", cols.notifications);
      await syncCollection("faqs", cols.faqs);
      await syncCollection("liveChats", cols.liveChats);

      // Customers live in the users collection — create / update / delete
      if (next.customers !== prev.customers) {
        const prevCust = prev.customers || [];
        const nextCust = next.customers || [];
        const prevMap = new Map(prevCust.map((c) => [c.id, c]));
        const nextIds = new Set(nextCust.map((c) => c.id).filter(Boolean));

        for (const c of nextCust) {
          if (!c?.id) continue;
          const payload = {
            ...stripMeta(c),
            role: c.role || "customer",
            email: (c.email || "").toLowerCase(),
          };
          try {
            if (!prevMap.has(c.id)) {
              await createDoc(cols.users, payload, c.id);
            } else if (JSON.stringify(prevMap.get(c.id)) !== JSON.stringify(c)) {
              await updateDocument(cols.users, c.id, payload);
            }
          } catch (err) {
            console.error(`[updateDB] failed upsert users/${c.id}`, err);
          }
        }
        for (const [id] of prevMap) {
          if (!nextIds.has(id)) {
            try {
              await deleteDocument(cols.users, id);
            } catch (err) {
              console.error(`[updateDB] failed delete users/${id}`, err);
            }
          }
        }
      }
    },
    [db]
  );


  // Presence heartbeat while signed in
  useEffect(() => {
    if (!authUser?.uid || !profile) return;
    const mode = profile.presenceMode || "auto";
    return startPresenceHeartbeat(authUser.uid, { mode });
  }, [authUser?.uid, profile?.presenceMode, profile?.id]);

  const value = {
    db,
    updateDB,
    ready,
    authResolved,
    authUser,
    profile,
    currentCustomer,
    isCustomerLoggedIn,
    isWriterLoggedIn,
    loginCustomer,
    signupCustomer,
    loginWithGoogle,
    logoutCustomer,
    loginWriter,
    logoutWriter,
    verifyWriter2FA,
    resendWriter2FA,
    mfaPending,
    mfaVerified,
    pricing,
    setPresenceMode: async (mode) => {
      if (!authUser?.uid) return;
      await setPresence(authUser.uid, {
        presenceMode: mode,
        online: mode !== "offline",
      });
    },
    staffOnline: (() => {
      const admin = users.find((u) => u.role === "admin" || u.role === "writer");
      return isUserOnline(admin);
    })(),
    isUserOnline,
    updatePricing: async (patch) => {
      const merged = normalizePricing({
        ...pricing,
        ...patch,
        academicLevels: patch.academicLevels ?? pricing?.academicLevels,
      });
      const next = {
        ...merged,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(firestore, cols.settings, "pricing"), next, { merge: true });
      setPricing(merged);
    },
    resetPassword,
    confirmPasswordResetCode,
    changeCustomerPassword,
    createDoc,
    updateDocument,
    deleteDocument,
    users,
    /** Live admin/writer account(s) for client dashboards */
    writerPublicProfile: (() => {
      const w = users.find((u) => u.role === "admin" || u.role === "writer");
      if (!w) return null;
      return {
        id: w.id,
        name: w.name || w.displayName || w.username || "Writer",
        photoURL: w.photoURL || "",
        email: w.email || "",
        role: w.role,
      };
    })(),
    /** Merge fields into the in-memory profile immediately (e.g. after photo upload). */
    patchProfile: (fields) => {
      if (!fields || typeof fields !== "object") return;
      setProfile((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...fields };
        setCachedProfile(next);
        return next;
      });
    },
    ADMIN_EMAIL,
    ADMIN_USERNAME,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
