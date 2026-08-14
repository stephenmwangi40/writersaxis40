/**
 * Online / offline presence helpers.
 * - Heartbeat while a dashboard tab is open
 * - Manual override for admin (online / offline / auto)
 * - Considered online if status is explicit online, or lastSeen within ONLINE_MS
 */

import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db as firestore } from "./firebase";
import { cols } from "./db";

export const ONLINE_MS = 45 * 1000; // 45 seconds

export function isUserOnline(user) {
  if (!user) return false;
  if (user.presenceMode === "offline") return false;
  if (user.presenceMode === "online") return true;
  // auto
  if (user.online === true) {
    const last = user.lastSeen?.toMillis?.()
      ? user.lastSeen.toMillis()
      : user.lastSeen
        ? new Date(user.lastSeen).getTime()
        : 0;
    if (!last) return !!user.online;
    return Date.now() - last < ONLINE_MS;
  }
  const last = user.lastSeen?.toMillis?.()
    ? user.lastSeen.toMillis()
    : user.lastSeen
      ? new Date(user.lastSeen).getTime()
      : 0;
  return last && Date.now() - last < ONLINE_MS;
}

export async function setPresence(uid, { online, presenceMode } = {}) {
  if (!uid) return;
  const patch = { lastSeen: serverTimestamp() };
  if (typeof online === "boolean") patch.online = online;
  if (presenceMode) patch.presenceMode = presenceMode;
  try {
    await updateDoc(doc(firestore, cols.users, uid), patch);
  } catch (e) {
    console.warn("presence update failed", e);
  }
}

/** Start heartbeat; returns cleanup fn */
export function startPresenceHeartbeat(uid, { mode = "auto" } = {}) {
  if (!uid || typeof window === "undefined") return () => {};

  let stopped = false;

  const beat = () => {
    if (stopped) return;
    if (document.visibilityState === "hidden") return;
    // If manual offline, only refresh lastSeen lightly without flipping online
    if (mode === "offline") {
      setPresence(uid, { online: false, presenceMode: "offline" });
      return;
    }
    if (mode === "online") {
      setPresence(uid, { online: true, presenceMode: "online" });
      return;
    }
    setPresence(uid, { online: true, presenceMode: "auto" });
  };

  beat();
  const iv = setInterval(beat, 15_000); // 15s heartbeat

  const onVis = () => {
    if (document.visibilityState === "visible") beat();
    else if (mode !== "online") {
      // mark away but keep lastSeen
      setPresence(uid, { online: false, presenceMode: mode === "offline" ? "offline" : "auto" });
    }
  };
  document.addEventListener("visibilitychange", onVis);

  const onLeave = () => {
    // best-effort offline
    try {
      setPresence(uid, { online: false, presenceMode: mode === "online" ? "online" : mode });
    } catch {}
  };
  window.addEventListener("beforeunload", onLeave);

  return () => {
    stopped = true;
    clearInterval(iv);
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("beforeunload", onLeave);
    onLeave();
  };
}

export function PresenceDot({ online, label, size = "md" }) {
  // This is a non-JSX helper file — UI component lives separately
  return null;
}
