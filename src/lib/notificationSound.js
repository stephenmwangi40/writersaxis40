/**
 * Soft notification chimes (Web Audio API — no asset file required).
 * Respects localStorage preference: inkwell_notif_sound = on|off
 */

const PREF_KEY = "inkwell_notif_sound";
let audioCtx = null;
let lastPlayedAt = 0;

export function isNotificationSoundEnabled() {
  try {
    const v = localStorage.getItem(PREF_KEY);
    if (v === null) return true;
    return v !== "off";
  } catch {
    return true;
  }
}

export function setNotificationSoundEnabled(on) {
  try {
    localStorage.setItem(PREF_KEY, on ? "on" : "off");
  } catch {}
}

function getCtx() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  return audioCtx;
}

function tone(notes, volume = 0.08) {
  if (!isNotificationSoundEnabled()) return;
  const now = Date.now();
  if (now - lastPlayedAt < 450) return;
  lastPlayedAt = now;

  try {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const t0 = ctx.currentTime + 0.015;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type || "sine";
      osc.frequency.value = n.f;
      gain.gain.setValueAtTime(0.0001, t0 + n.start);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + n.start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0 + n.start);
      osc.stop(t0 + n.start + n.dur + 0.02);
    }
  } catch (e) {
    console.warn("notification sound failed", e);
  }
}

/** Standard alert chime (notifications, new messages inbound) */
export function playNotificationSound() {
  tone([
    { f: 880, start: 0, dur: 0.11 },
    { f: 1174.66, start: 0.1, dur: 0.16 },
  ]);
}

/** Softer blip when you send a message */
export function playSendSound() {
  tone([{ f: 720, start: 0, dur: 0.08, type: "triangle" }], 0.05);
}

/**
 * Call when the set of active ids grows.
 * prevIdsRef = useRef(new Set())
 */
export function maybePlayForNewIds(prevIdsRef, currentIds, play = playNotificationSound) {
  const next = new Set(currentIds);
  let hasNew = false;
  for (const id of next) {
    if (!prevIdsRef.current.has(id)) {
      hasNew = true;
      break;
    }
  }
  if (prevIdsRef.current.size > 0 && hasNew) play();
  prevIdsRef.current = next;
}
