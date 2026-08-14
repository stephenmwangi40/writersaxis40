
/**
 * Normalize Firestore Timestamp | Date | string | number → sortable ms.
 */
export function toMillis(value) {
  if (value == null || value === "") return 0;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const t = Date.parse(value);
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof value?.toMillis === "function") {
    try {
      return value.toMillis();
    } catch {
      return 0;
    }
  }
  if (typeof value?.seconds === "number") {
    return value.seconds * 1000 + Math.floor((value.nanoseconds || 0) / 1e6);
  }
  if (value instanceof Date) return value.getTime();
  const t = Date.parse(String(value));
  return Number.isNaN(t) ? 0 : t;
}

/** Newest first */
export function sortByDateDesc(a, b, key = "createdAt") {
  return toMillis(b?.[key]) - toMillis(a?.[key]);
}

/** Oldest first */
export function sortByDateAsc(a, b, key = "createdAt") {
  return toMillis(a?.[key]) - toMillis(b?.[key]);
}

export function formatDate(value) {
  const ms = toMillis(value);
  if (!ms) return "—";
  try {
    return new Date(ms).toLocaleString();
  } catch {
    return String(value);
  }
}
