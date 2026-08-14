import { initializeApp } from "firebase/app";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Firebase config is loaded from environment variables (see .env at the
// project root). Never hardcode these values in source — Vite inlines
// VITE_* vars into the client bundle at build time, so keeping them in
// .env (git-ignored) is what keeps them out of version control, not what
// keeps them off the client (Firebase web config is inherently public;
// access is enforced by firestore.rules / storage rules, not by hiding
// this object).
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error(
    "[firebase] Missing VITE_FIREBASE_* environment variables. Check your .env file."
  );
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Keep users signed in across hard refreshes (localStorage). Await this
// before treating auth as resolved so a refresh does not look logged-out.
export const authPersistenceReady = setPersistence(auth, browserLocalPersistence).catch((e) => {
  console.warn("[firebase] setPersistence failed", e?.message || e);
});

// Analytics only in browser
let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then((yes) => {
    if (yes) analytics = getAnalytics(app);
  });
}

export { app, analytics };
export default app;
