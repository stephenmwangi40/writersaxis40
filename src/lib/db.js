/**
 * Writers Axis data utilities + Firestore collection helpers.
 * Pricing & status constants remain client-side pure functions.
 */

import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db as firestore } from "./firebase";

/** Default / fallback rate (Undergraduate) */
export const WORD_RATE = 0.04;
/** One page ≈ 275 words (admin can change) */
export const WORDS_PER_PAGE = 275;

/** Default academic levels and recommended rates per word (admin-editable) */
export const DEFAULT_ACADEMIC_LEVELS = [
  { id: "high-school", label: "High School", rate: 0.025 },
  { id: "college", label: "College", rate: 0.03 },
  { id: "undergraduate", label: "Undergraduate", rate: 0.04 },
  { id: "master", label: "Master", rate: 0.06 },
  { id: "phd", label: "Ph.D.", rate: 0.08 },
];

export const DEFAULT_PRICING = {
  wordRate: WORD_RATE,
  wordsPerPage: WORDS_PER_PAGE,
  academicLevels: DEFAULT_ACADEMIC_LEVELS,
};

/** Normalize pricing from Firestore / cache so academicLevels always exist */
export function normalizePricing(raw) {
  const base = raw && typeof raw === "object" ? raw : {};
  const wpp = Number(base.wordsPerPage) > 0 ? Number(base.wordsPerPage) : WORDS_PER_PAGE;
  let levels =
    Array.isArray(base.academicLevels) && base.academicLevels.length
      ? base.academicLevels.map((l) => ({
          id: String(l.id || l.label || "")
            .toLowerCase()
            .replace(/\s+/g, "-") || "level",
          label: String(l.label || l.id || "Level"),
          rate: Number(l.rate) > 0 ? Number(l.rate) : WORD_RATE,
        }))
      : DEFAULT_ACADEMIC_LEVELS.map((l) => ({ ...l }));
  const seen = new Set();
  levels = levels.map((l, i) => {
    let id = l.id;
    if (seen.has(id)) id = `${id}-${i}`;
    seen.add(id);
    return { ...l, id };
  });
  const defaultRate =
    Number(base.wordRate) > 0
      ? Number(base.wordRate)
      : levels.find((l) => l.id === "undergraduate")?.rate || WORD_RATE;
  return {
    wordRate: defaultRate,
    wordsPerPage: wpp,
    academicLevels: levels,
  };
}

export function getRateForLevel(pricing, academicLevelId) {
  const p = normalizePricing(pricing);
  if (academicLevelId) {
    const found = p.academicLevels.find(
      (l) => l.id === academicLevelId || l.label === academicLevelId
    );
    if (found && Number(found.rate) > 0) return Number(found.rate);
  }
  return Number(p.wordRate) > 0 ? Number(p.wordRate) : WORD_RATE;
}

export function priceFromWords(words, rate = WORD_RATE) {
  const w = Math.max(0, Number(words) || 0);
  const r = Number(rate) > 0 ? Number(rate) : WORD_RATE;
  return Math.round(w * r * 100) / 100;
}

export function priceFromPages(pages, rate = WORD_RATE, wpp = WORDS_PER_PAGE) {
  const wordsPerPage = Number(wpp) > 0 ? Number(wpp) : WORDS_PER_PAGE;
  return priceFromWords((Number(pages) || 0) * wordsPerPage, rate);
}

export const STATUS_LABELS = {
  assigned: "Assigned",
  drafting: "Drafting",
  review: "In review",
  revision: "Revision",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_COLORS = {
  assigned: "bg-blue-tint text-blue-dark",
  drafting: "bg-amber-50 text-amber-800",
  review: "bg-purple-50 text-purple-800",
  revision: "bg-orange-50 text-orange-800",
  delivered: "bg-green-50 text-green-800",
  cancelled: "bg-red-50 text-red-700",
};

export const STATUS_ORDER = ["assigned", "drafting", "review", "revision", "delivered"];

// ---------------------------------------------------------------------------
// Seed data (used once when collections are empty)
// ---------------------------------------------------------------------------

export function getSeedData() {
  return {
    customers: [
      {
        id: "c1",
        name: "Amara Chen",
        email: "amara@brightleaf.co",
        password: "demo1234",
        joined: "2026-03-02",
        avatarColor: "#007BFF",
        company: "Brightleaf Co.",
        role: "customer",
      },
      {
        id: "c2",
        name: "Deacon Frost",
        email: "deacon@northline.io",
        password: "demo1234",
        joined: "2026-04-11",
        avatarColor: "#6C757D",
        company: "Northline",
        role: "customer",
      },
      {
        id: "c3",
        name: "Priya Nair",
        email: "priya@quillworks.com",
        password: "demo1234",
        joined: "2026-05-19",
        avatarColor: "#FFD700",
        company: "Quillworks",
        role: "customer",
      },
    ],
    orders: [
      {
        id: "ORD-1042",
        customerId: "c1",
        title: "Series A pitch narrative",
        type: "Business Copy",
        pages: 6,
        words: 1500,
        deadline: "2026-08-10",
        price: 60,
        status: "drafting",
        createdAt: "2026-08-01",
        notes: "",
      },
      {
        id: "ORD-1041",
        customerId: "c2",
        title: "Market research whitepaper",
        type: "Research Report",
        pages: 14,
        words: 3500,
        deadline: "2026-08-06",
        price: 140,
        status: "review",
        createdAt: "2026-07-28",
        notes: "",
      },
      {
        id: "ORD-1040",
        customerId: "c3",
        title: "Brand voice style guide",
        type: "Brand Copy",
        pages: 8,
        words: 2000,
        deadline: "2026-07-30",
        price: 80,
        status: "delivered",
        createdAt: "2026-07-15",
        notes: "Approved and paid.",
      },
      {
        id: "ORD-1039",
        customerId: "c1",
        title: "Product launch press kit",
        type: "PR",
        pages: 5,
        words: 1200,
        deadline: "2026-08-15",
        price: 48,
        status: "assigned",
        createdAt: "2026-08-03",
        notes: "",
      },
    ],
    payments: [
      {
        id: "pay1",
        orderId: "ORD-1040",
        customerId: "c3",
        amount: 80,
        status: "released",
        method: "card",
        date: "2026-07-30",
      },
      {
        id: "pay2",
        orderId: "ORD-1041",
        customerId: "c2",
        amount: 140,
        status: "held",
        method: "card",
        date: "2026-07-28",
      },
    ],
    paymentMethods: [
      {
        id: "pm1",
        customerId: "c1",
        brand: "Visa",
        last4: "4242",
        exp: "09/28",
        isDefault: true,
      },
      {
        id: "pm2",
        customerId: "c2",
        brand: "Mastercard",
        last4: "5555",
        exp: "12/27",
        isDefault: true,
      },
    ],
    messages: [
      {
        id: "m1",
        orderId: "ORD-1042",
        from: "writer",
        body: "I've started the first draft of the Series A narrative. Expect a review-ready version by Thursday.",
        at: "2026-08-02T10:15:00Z",
      },
      {
        id: "m2",
        orderId: "ORD-1042",
        from: "customer",
        body: "Great — please emphasise the traction metrics in section 3.",
        at: "2026-08-02T14:22:00Z",
      },
      {
        id: "m3",
        orderId: "ORD-1041",
        from: "writer",
        body: "Whitepaper is in review. Let me know if the competitive landscape section needs expansion.",
        at: "2026-08-01T09:00:00Z",
      },
    ],
    documents: [],
    blogs: [
      {
        id: "b1",
        title: "How a shared status ribbon cuts check-in calls",
        imageUrl:
          "https://images.unsplash.com/photo-1553877522-43274bbae9c4?w=800&h=450&fit=crop",
        author: "Admin Desk",
        date: "2026-07-12",
        body: "When client and writer share one status ribbon — Assigned, Drafting, Review, Delivered — the need for check-in calls drops sharply. Here is how we designed that workflow and what teams report after a month on the desk.\n\nStart with a clear brief, assign a specialist, and keep every revision on the same order card. Files and messages stay attached so nothing lives in a lost inbox.",
      },
      {
        id: "b2",
        title: "Pricing writing work by the word without surprises",
        imageUrl:
          "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=450&fit=crop",
        author: "Theo Marsh",
        date: "2026-06-28",
        body: "Transparent per-word rates help clients budget and writers plan capacity. At $0.04 per word, estimates update as soon as the brief’s length is set.\n\nWe still recommend a short scope call for research-heavy pieces, but the math stays visible on every order.",
      },
      {
        id: "b3",
        title: "What we look for when vetting a new writer",
        imageUrl:
          "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=450&fit=crop",
        author: "Admin Desk",
        date: "2026-05-15",
        body: "Portfolio strength, craft specialty, and response discipline matter more than a long generalist list. Writers who own a category — pitch copy, research, brand voice — deliver more consistent work for clients who return.",
      },
    ],
    samples: [
      {
        id: "s1",
        category: "Business",
        subcategory: "Pitch narrative",
        title: "Series A narrative — fintech",
        paper:
          "A six-page investor narrative covering problem, solution, market, and traction. Written for a seed-to-Series A fintech raising a growth round. Tone: confident, concrete, free of jargon.",
      },
      {
        id: "s2",
        category: "Research",
        subcategory: "Whitepaper",
        title: "Market whitepaper — B2B SaaS",
        paper:
          "Fourteen-page research overview with sourced claims, competitive landscape, and recommended positioning for a B2B analytics product entering mid-market.",
      },
      {
        id: "s3",
        category: "Brand",
        subcategory: "Style guide",
        title: "Brand voice style guide",
        paper:
          "Voice principles, do/don’t examples, and sample web copy for a consumer lifestyle brand expanding into subscription product pages.",
      },
      {
        id: "s4",
        category: "PR",
        subcategory: "Press kit",
        title: "Product launch press kit",
        paper:
          "Press release, founder bio, boilerplate, and FAQ designed for tech and trade outlets covering a hardware launch.",
      },
    ],
    supportTickets: [],
    contacts: [],
    faqs: [
      {
        id: "faq1",
        question: "How fast is a writer assigned?",
        answer: "Most briefs are matched to a vetted writer within a few hours on business days. You will see the order move to Assigned on your dashboard as soon as it happens.",
        order: 1,
      },
      {
        id: "faq2",
        question: "Can I request changes after delivery?",
        answer: "Yes. Every plan includes revision rounds. Request a revision from the order page — your writer is notified immediately with your notes.",
        order: 2,
      },
      {
        id: "faq3",
        question: "Is my payment protected?",
        answer: "Card payments are held securely and only released to the writer once you approve the final draft.",
        order: 3,
      },
      {
        id: "faq4",
        question: "Can I upload my own reference files?",
        answer: "Yes — when you submit a brief you can attach reference documents, and your writer can upload finished drafts to the same order.",
        order: 4,
      },
      {
        id: "faq5",
        question: "How do I become a writer on the platform?",
        answer: "Writer accounts are set up by our team after a short portfolio review. Once live, you get a desk with earnings, customers, and full order control.",
        order: 5,
      },
    ],
    contacts: [],
    reviews: [
      {
        id: "rev1",
        orderId: "ORD-1040",
        customerId: "c3",
        rating: 5,
        comment: "Clear, on-brand style guide. Easy collaboration throughout.",
        createdAt: "2026-07-31T12:00:00Z",
      },
      {
        id: "rev2",
        orderId: "ORD-1041",
        customerId: "c2",
        rating: 4,
        comment: "Strong research section. Minor tweaks needed on competitive landscape.",
        createdAt: "2026-08-02T09:30:00Z",
      },
    ],
    pages: [
      {
        id: "policies",
        title: "Policies",
        slug: "policies",
        body: "All projects are priced at $0.04 per word. Card payments are held in escrow and only released after you approve the final draft. Request revisions from any order in review or delivered. Client briefs and files are confidential.",
        updatedAt: "2026-08-01",
      },
      {
        id: "privacy",
        title: "Privacy Policy",
        slug: "privacy",
        body: "We collect account details, order briefs, and payment metadata needed to deliver writing services. Data is stored securely in Firebase and is never sold. You may request export or deletion of your account data by contacting support. Session data and analytics may be used to improve the product.",
        updatedAt: "2026-08-01",
      },
      {
        id: "terms",
        title: "Terms of Service",
        slug: "terms",
        body: "By placing an order you agree to pay the quoted per-word rate. Escrow funds release after final approval. Revision rounds are included as described on each order. Writers retain no rights to client-owned deliverables after payment. Writers Axis may refuse briefs that violate law or our code of conduct.",
        updatedAt: "2026-08-01",
      },
    ],
    admin: {
      id: "admin",
      name: "Stephen Murigi",
      email: "writersaxis1@gmail.com",
      username: "admin",
      role: "admin",
      avatarColor: "#007BFF",
      joined: "2025-01-01",
    },
  };
}

// ---------------------------------------------------------------------------
// Firestore helpers
// ---------------------------------------------------------------------------

export const cols = {
  users: "users",
  orders: "orders",
  payments: "payments",
  paymentMethods: "paymentMethods",
  messages: "messages",
  documents: "documents",
  blogs: "blogs",
  samples: "samples",
  supportTickets: "supportTickets",
  contacts: "contacts",
  pages: "pages",
  reviews: "reviews",
  faqs: "faqs",
  settings: "settings",
  notifications: "notifications",
  liveChats: "liveChats",
  meta: "meta",
};

/** One-time seed of all collections if meta/seed is missing */
export async function ensureSeeded() {
  try {
    const metaRef = doc(firestore, cols.meta, "seed");
    const metaSnap = await getDoc(metaRef);
    if (metaSnap.exists() && metaSnap.data()?.done) return false;

    const seed = getSeedData();
    const batch = writeBatch(firestore);

    batch.set(doc(firestore, cols.users, "admin"), {
      ...seed.admin,
      createdAt: serverTimestamp(),
    });

    for (const c of seed.customers) {
      const { password, ...profile } = c;
      batch.set(doc(firestore, cols.users, c.id), {
        ...profile,
        createdAt: serverTimestamp(),
      });
    }

    for (const o of seed.orders) {
      batch.set(doc(firestore, cols.orders, o.id), {
        ...o,
        updatedAt: serverTimestamp(),
      });
    }
    for (const p of seed.payments) {
      batch.set(doc(firestore, cols.payments, p.id), p);
    }
    for (const m of seed.paymentMethods) {
      batch.set(doc(firestore, cols.paymentMethods, m.id), m);
    }
    for (const msg of seed.messages) {
      batch.set(doc(firestore, cols.messages, msg.id), msg);
    }
    for (const b of seed.blogs) {
      batch.set(doc(firestore, cols.blogs, b.id), b);
    }
    for (const s of seed.samples) {
      batch.set(doc(firestore, cols.samples, s.id), s);
    }
    for (const pg of seed.pages || []) {
      batch.set(doc(firestore, cols.pages, pg.id), pg);
    }
    for (const rv of seed.reviews || []) {
      batch.set(doc(firestore, cols.reviews, rv.id), rv);
    }
    for (const f of seed.faqs || []) {
      batch.set(doc(firestore, cols.faqs, f.id), f);
    }
    batch.set(doc(firestore, cols.settings, "pricing"), {
      ...DEFAULT_PRICING,
      academicLevels: DEFAULT_ACADEMIC_LEVELS.map((l) => ({ ...l })),
      updatedAt: serverTimestamp(),
    });

    batch.set(metaRef, { done: true, at: serverTimestamp() });
    await batch.commit();
    return true;
  } catch (err) {
    console.error("Seed error (rules may block until you deploy them):", err);
    return false;
  }
}

/** Subscribe to an entire collection */
export function subscribeCollection(name, callback) {
  const colRef = collection(firestore, name);
  return onSnapshot(
    colRef,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(items);
    },
    (err) => {
      console.error(`Firestore listen error (${name}):`, err);
      callback([]);
    }
  );
}

export async function createDoc(collectionName, data, id = null) {
  if (id) {
    await setDoc(doc(firestore, collectionName, id), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return id;
  }
  const ref = await addDoc(collection(firestore, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateDocument(collectionName, id, data) {
  await updateDoc(doc(firestore, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDocument(collectionName, id) {
  await deleteDoc(doc(firestore, collectionName, id));
}

/**
 * Resize + compress an image file to a small JPEG data URL.
 * Max edge ~280px, quality ~0.7 → typically 15–60 KB (safe for Firestore).
 * Uses object URL for faster decode; times out after 12s so UI never hangs.
 */
export function compressImageFile(file, maxEdge = 280, quality = 0.7) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file selected."));
      return;
    }
    const timer = setTimeout(() => {
      reject(new Error("Image processing timed out. Try a smaller photo."));
    }, 12000);

    const done = (fn) => (arg) => {
      clearTimeout(timer);
      fn(arg);
    };

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        let { width, height } = img;
        if (!width || !height) {
          done(reject)(new Error("Could not read image dimensions."));
          return;
        }
        if (width > maxEdge || height > maxEdge) {
          if (width >= height) {
            height = Math.round((height * maxEdge) / width);
            width = maxEdge;
          } else {
            width = Math.round((width * maxEdge) / height);
            height = maxEdge;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          done(reject)(new Error("Canvas not available in this browser."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        URL.revokeObjectURL(objectUrl);
        if (!dataUrl || dataUrl.length < 32) {
          done(reject)(new Error("Could not compress image."));
          return;
        }
        done(resolve)(dataUrl);
      } catch (e) {
        URL.revokeObjectURL(objectUrl);
        done(reject)(e);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      done(reject)(new Error("Could not decode image. Use JPG or PNG."));
    };
    img.src = objectUrl;
  });
}

/**
 * Prepare a profile photo for saving on the user document.
 * Compresses client-side only (no Storage) so it never hangs on network/rules.
 * Returns a small data URL suitable for Firestore photoURL.
 */
export async function uploadProfilePhoto(userId, file) {
  if (!file) throw new Error("No file selected.");
  const compressed = await compressImageFile(file);
  if (compressed.length > 900_000) {
    throw new Error("Photo is still too large after compression. Try a smaller image.");
  }
  return compressed;
}

/** No-op cleanup (photos stored as data URLs on the user doc). */
export async function deleteProfilePhoto(_userId) {
  return;
}

/** Race a promise against a timeout so UI never stays on "Uploading…". */
export function withTimeout(promise, ms = 15000, message = "Request timed out.") {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(message)), ms);
    Promise.resolve(promise).then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });
}

/**
 * Publish the admin/writer name + photo to a public settings doc so marketing pages
 * (and logged-out visitors) can show the live profile without reading /users.
 * settings/* is publicly readable per firestore.rules.
 */
export async function publishPublicWriterProfile(fields = {}) {
  const payload = {
    updatedAt: serverTimestamp(),
  };
  const strKeys = [
    "name",
    "photoURL",
    "specialty",
    "bio",
    "location",
    "languages",
    "experience",
    "title",
  ];
  for (const k of strKeys) {
    if (fields[k] != null) payload[k] = String(fields[k]).trim();
  }
  if (fields.rating != null && fields.rating !== "") {
    const n = Number(fields.rating);
    if (!Number.isNaN(n)) payload.rating = n;
  }
  if (fields.orders != null && fields.orders !== "") {
    const n = Number(fields.orders);
    if (!Number.isNaN(n)) payload.orders = n;
  }
  await setDoc(doc(firestore, cols.settings, "publicWriter"), payload, { merge: true });
  return payload;
}

/** Subscribe to the public writer profile (name + photo for marketing). */
export function subscribePublicWriterProfile(callback) {
  return onSnapshot(
    doc(firestore, cols.settings, "publicWriter"),
    (snap) => {
      callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    },
    () => callback(null)
  );
}

// Legacy localStorage bridge (marketing pages still use getDB for blogs/samples
// until they are migrated; AppContext keeps this in sync)
const LOCAL_KEY = "inkwell_db_v3";
const PROFILE_CACHE_KEY = "inkwell_profile_v1";

export function getCachedProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCachedProfile(profile) {
  try {
    if (profile) localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
    else localStorage.removeItem(PROFILE_CACHE_KEY);
  } catch {}
}

/** Instant hydrate of collection arrays from last known local cache */
export function getCachedCollections() {
  try {
    const d = getDB() || {};
    return {
      customers: Array.isArray(d.customers) ? d.customers : [],
      orders: Array.isArray(d.orders) ? d.orders : [],
      payments: Array.isArray(d.payments) ? d.payments : [],
      paymentMethods: Array.isArray(d.paymentMethods) ? d.paymentMethods : [],
      messages: Array.isArray(d.messages) ? d.messages : [],
      documents: Array.isArray(d.documents) ? d.documents : [],
      blogs: Array.isArray(d.blogs) ? d.blogs : [],
      samples: Array.isArray(d.samples) ? d.samples : [],
      supportTickets: Array.isArray(d.supportTickets) ? d.supportTickets : [],
      contacts: Array.isArray(d.contacts) ? d.contacts : [],
      pages: Array.isArray(d.pages) ? d.pages : [],
      reviews: Array.isArray(d.reviews) ? d.reviews : [],
      notifications: Array.isArray(d.notifications) ? d.notifications : [],
      faqs: Array.isArray(d.faqs) ? d.faqs : [],
      liveChats: Array.isArray(d.liveChats) ? d.liveChats : [],
      pricing: normalizePricing(d.pricing),
    };
  } catch {
    return {
      customers: [],
      orders: [],
      payments: [],
      paymentMethods: [],
      messages: [],
      documents: [],
      blogs: [],
      samples: [],
      supportTickets: [],
      contacts: [],
      pages: [],
      reviews: [],
      notifications: [],
      faqs: [],
      liveChats: [],
      pricing: normalizePricing(null),
    };
  }
}


export function getDB() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const seed = getSeedData();
  return {
    blogs: seed.blogs,
    samples: seed.samples,
    orders: [],
    customers: [],
    messages: [],
    payments: [],
    paymentMethods: [],
    documents: [],
    session: { customerEmail: null, writerIn: false },
    writerAuth: { username: "admin", password: "WritersAxisAdmin2026!" },
  };
}

export function saveDB(data) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event("inkwell-db-updated"));
  } catch {}
}

export function seedDB() {
  return getSeedData();
}
