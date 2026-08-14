/**
 * Real-time typing indicators via Firestore.
 * A side is "typing" if their timestamp is within TYPING_MS of now.
 */

import { doc, setDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db as firestore } from "./firebase";

export const TYPING_MS = 3500;

function typingRef(orderId) {
  return doc(firestore, "typing", orderId);
}

export async function setTyping(orderId, role, isTyping) {
  if (!orderId || !role) return;
  const field = role === "writer" || role === "admin" ? "writerTypingAt" : "customerTypingAt";
  try {
    await setDoc(
      typingRef(orderId),
      {
        [field]: isTyping ? Date.now() : 0,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (e) {
    console.warn("typing update failed", e);
  }
}

function toMs(ts) {
  if (!ts) return 0;
  if (typeof ts === "number") return ts;
  if (ts.toMillis) return ts.toMillis();
  const n = new Date(ts).getTime();
  return Number.isNaN(n) ? 0 : n;
}

export function isTypingFresh(ts) {
  const n = toMs(ts);
  return n > 0 && Date.now() - n < TYPING_MS;
}

/**
 * Subscribe to raw typing timestamps for an order.
 * callback({ customerTypingAt, writerTypingAt })
 */
export function subscribeTyping(orderId, callback) {
  if (!orderId) return () => {};
  return onSnapshot(
    typingRef(orderId),
    (snap) => {
      const d = snap.exists() ? snap.data() : {};
      callback({
        customerTypingAt: d.customerTypingAt || 0,
        writerTypingAt: d.writerTypingAt || 0,
      });
    },
    () => callback({ customerTypingAt: 0, writerTypingAt: 0 })
  );
}
