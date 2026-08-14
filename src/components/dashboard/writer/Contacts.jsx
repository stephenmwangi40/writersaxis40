import { useState } from "react";
import { sortByDateDesc, formatDate } from "../../../lib/dates";
import Button from "../../ui/Button";

export default function WriterContacts({ contacts = [], onReply, onDelete, onMarkRead }) {
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState("");
  const sorted = [...contacts].sort((a, b) => sortByDateDesc(a, b, "createdAt"));

  const open = selected ? contacts.find((c) => c.id === selected) : null;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Contact inbox</h2>
        <p className="text-sm text-slate">Messages from the public Contact page — separate from order chat.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-2 lg:col-span-2">
          {sorted.length === 0 && (
            <div className="rounded-2xl border border-line bg-white p-5 text-sm text-slate">No contact messages yet.</div>
          )}
          {sorted.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelected(c.id);
                setReply(c.reply || "");
                if (!c.read) onMarkRead?.(c.id);
              }}
              className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                selected === c.id ? "border-blue bg-blue-tint" : "border-line bg-white hover:border-blue/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-ink truncate">{c.name}</span>
                {!c.read && <span className="h-2 w-2 shrink-0 rounded-full bg-blue" />}
              </div>
              <div className="mt-0.5 text-xs text-slate truncate">{c.email}</div>
              <div className="mt-1 text-sm text-ink-soft line-clamp-2">{c.message}</div>
              <div className="mt-1 text-[0.7rem] text-slate">{formatDate(c.createdAt)}</div>
              {c.reply && <div className="mt-1 text-[0.7rem] font-medium text-success">Replied</div>}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3">
          {!open ? (
            <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-slate">
              Select a message to read and reply.
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-ink">{open.name}</h3>
                  <a href={`mailto:${open.email}`} className="text-sm text-blue hover:underline">{open.email}</a>
                  <p className="mt-1 text-xs text-slate">{formatDate(open.createdAt)}</p>
                </div>
                <Button type="button" variant="ghost" onClick={() => onDelete?.(open.id)} className="text-danger text-sm">
                  Delete
                </Button>
              </div>
              <div className="rounded-lg bg-slate-tint/50 p-4 text-sm text-ink whitespace-pre-wrap">{open.message}</div>

              {open.reply && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm">
                  <div className="mb-1 text-xs font-semibold text-success">Your reply · {(open.repliedAt || "").slice(0, 16).replace("T", " ")}</div>
                  <div className="whitespace-pre-wrap text-ink">{open.reply}</div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium">Reply</label>
                <textarea
                  rows={4}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type your reply…"
                  className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      if (!reply.trim()) return;
                      onReply?.(open.id, reply.trim());
                    }}
                  >
                    Save reply
                  </Button>
                  <a
                    href={`mailto:${open.email}?subject=${encodeURIComponent("Re: your message to Writers Axis")}&body=${encodeURIComponent(reply)}`}
                    className="inline-flex items-center rounded-[10px] border border-line px-4 py-2 text-sm font-medium text-ink hover:border-blue"
                  >
                    Open in email client
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
