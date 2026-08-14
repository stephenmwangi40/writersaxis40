import { formatDate } from "../../../lib/dates";

/** Never render raw objects (Firestore Timestamp = {seconds, nanoseconds}). */
function asText(value) {
  if (value == null || value === "") return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (typeof value === "object" && (value.seconds != null || typeof value.toMillis === "function")) {
    return formatDate(value);
  }
  try {
    const formatted = formatDate(value);
    return formatted !== "—" ? formatted : "";
  } catch {
    return "";
  }
}

export default function WriterNotifications({ items = [], dismissed, onDismiss, onOpen }) {
  const list = (Array.isArray(items) ? items : []).filter((n) => n && !dismissed?.has?.(n.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Notifications</h2>
          <p className="text-sm text-slate">Orders, messages, live chat, and system alerts.</p>
        </div>
        {list.length > 0 && (
          <button
            type="button"
            className="text-sm font-medium text-blue hover:underline"
            onClick={() => list.forEach((n) => onDismiss?.(n.id))}
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-2">
        {list.length === 0 ? (
          <p className="rounded-xl border border-line bg-white p-6 text-sm text-slate">
            You&apos;re all caught up.
          </p>
        ) : (
          list.map((n) => {
            const title = asText(n.title) || "Notification";
            const body = asText(n.body);
            const time = asText(n.time);
            return (
              <div
                key={n.id || `${title}-${time}`}
                className="flex items-start gap-3 rounded-xl border border-line bg-white p-4 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <strong className="text-ink">{title}</strong>
                  {body ? <p className="mt-0.5 whitespace-pre-wrap text-slate">{body}</p> : null}
                  {time ? <p className="mt-1 text-xs text-slate">{time}</p> : null}
                  {n.view ? (
                    <button
                      type="button"
                      className="mt-2 text-sm font-medium text-blue hover:underline"
                      onClick={() => onOpen?.(n.view)}
                    >
                      Open
                    </button>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="shrink-0 text-lg leading-none text-slate hover:text-danger"
                  aria-label="Dismiss"
                  onClick={() => onDismiss?.(n.id)}
                >
                  ×
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
