/**
 * Admin two-factor authentication (email OTP).
 * Codes are stored hashed in Firestore with a short TTL.
 */

import { doc, setDoc, getDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db as firestore } from "./firebase";
import { cols } from "./db";
import { send2FACodeEmail } from "./notify";

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;
const SESSION_KEY = "inkwell_admin_mfa";

function randomCode() {
  // 6-digit numeric
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function challengeRef(uid) {
  return doc(firestore, cols.meta, `mfa_${uid}`);
}

/** Whether MFA is enabled for this admin profile (default true) */
export function isMfaEnabled(profile) {
  if (!profile) return true;
  if (profile.role !== "admin" && profile.role !== "writer") return false;
  return profile.mfaEnabled !== false; // default on
}

export function isMfaSessionValid(uid) {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (data.uid !== uid) return false;
    if (Date.now() > data.exp) {
      localStorage.removeItem(SESSION_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function markMfaVerified(uid) {
  // Session lasts 12 hours (localStorage so refresh does not force 2FA again)
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ uid, exp: Date.now() + 12 * 60 * 60 * 1000 })
  );
}

export function clearMfaSession() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Issue a new OTP for the given admin uid/email and email it.
 */
export async function issueAdminMfaCode(uid, email) {
  const code = randomCode();
  const hash = await sha256(code + uid);
  const expiresAt = Date.now() + CODE_TTL_MS;

  await setDoc(challengeRef(uid), {
    hash,
    expiresAt,
    attempts: 0,
    email: email || "",
    createdAt: serverTimestamp(),
  });

  const sendResult = await send2FACodeEmail(code, 10);

  // In dev without Web3Forms, surface code in console so admin can still log in
  if (!sendResult.sent) {
    console.info("[2FA] Email not sent. Dev code for admin:", code);
  }

  return {
    ok: true,
    emailed: !!sendResult.sent,
    // Never return the code to the client in production UI — only for local debugging flag
    devCode: !sendResult.sent && import.meta.env.DEV ? code : undefined,
  };
}

/**
 * Verify OTP. Returns { ok, error? }
 */
export async function verifyAdminMfaCode(uid, code) {
  const snap = await getDoc(challengeRef(uid));
  if (!snap.exists()) {
    return { ok: false, error: "No active code. Request a new one." };
  }
  const data = snap.data();
  if (Date.now() > (data.expiresAt || 0)) {
    await deleteDoc(challengeRef(uid)).catch(() => {});
    return { ok: false, error: "Code expired. Request a new one." };
  }
  if ((data.attempts || 0) >= MAX_ATTEMPTS) {
    await deleteDoc(challengeRef(uid)).catch(() => {});
    return { ok: false, error: "Too many attempts. Request a new code." };
  }

  const hash = await sha256(String(code).trim() + uid);
  if (hash !== data.hash) {
    await setDoc(challengeRef(uid), { ...data, attempts: (data.attempts || 0) + 1 }, { merge: true });
    return { ok: false, error: "Incorrect code." };
  }

  await deleteDoc(challengeRef(uid)).catch(() => {});
  markMfaVerified(uid);
  return { ok: true };
}
