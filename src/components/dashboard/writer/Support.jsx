import { useState } from "react";
import { sortByDateDesc } from "../../../lib/dates";
import Button from "../../ui/Button";

export default function WriterSupport({ tickets = [], onSubmit, onReply, onDelete, onMarkRead }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sent, setSent] = useState(false);
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState("");

  const sorted = [...tickets].sort((a, b) => sortByDateDesc(a, b, "createdAt") || sortByDateDesc(a, b, "time"));
  const open = selected ? tickets.find((t) => t.id === selected) : null;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Support</h2>
        <p className="text-sm text-slate">Customer support tickets and your own desk requests.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Inbox */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-ink">Ticket inbox</h3>
          {sorted.length === 0 && (
            <div className="rounded-2xl border border-line bg-white p-4 text-sm text-slate">No tickets yet.</div>
          )}
          {sorted.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSelected(t.id);
                setReply(t.reply || "");
                if (!t.read) onMarkRead?.(t.id);
              }}
              className={`w-full rounded-xl border px-4 py-3 text-left ${
                selected === t.id ? "border-blue bg-blue-tint" : "border-line bg-white hover:border-blue/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-ink truncate">{t.subject}</span>
                {!t.read && <span className="h-2 w-2 shrink-0 rounded-full bg-blue" />}
              </div>
              <div className="mt-0.5 text-xs text-slate">
                {t.fromName || t.from || "Customer"} · {(t.createdAt || t.time || "").toString().slice(0, 16).replace("T", " ")}
              </div>
              {t.reply && <div className="mt-1 text-[0.7rem] font-medium text-success">Replied</div>}
            </button>
          ))}
        </div>

        {/* Detail / new ticket */}
        <div className="space-y-4">
          {open ? (
            <div className="space-y-3 rounded-2xl border border-line bg-white p-5">
              <div className="flex justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-ink">{open.subject}</h3>
                  <p className="text-xs text-slate">{open.fromName || open.from} · {open.fromEmail}</p>
                </div>
                <button type="button" className="text-sm text-danger hover:underline" onClick={() => onDelete?.(open.id)}>
                  Delete
                </button>
              </div>
              <div className="rounded-lg bg-slate-tint/50 p-3 text-sm whitespace-pre-wrap">{open.body}</div>
              {open.reply && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm whitespace-pre-wrap">
                  <div className="mb-1 text-xs font-semibold text-success">Reply</div>
                  {open.reply}
                </div>
              )}
              <textarea
                rows={3}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write a reply…"
                className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
              />
              <Button
                type="button"
                onClick={() => {
                  if (!reply.trim()) return;
                  onReply?.(open.id, reply.trim());
                }}
              >
                Save reply
              </Button>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-sm text-slate">
              Select a ticket to reply, or submit a new desk ticket below.
            </div>
          )}

          <form
            className="space-y-3 rounded-2xl border border-line bg-white p-5"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit?.({ subject, body });
              setSubject("");
              setBody("");
              setSent(true);
            }}
          >
            <h3 className="font-semibold text-ink">New desk ticket</h3>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Message"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
            {sent && <div className="rounded-lg bg-green-50 px-3 py-2 text-sm text-success">Ticket saved.</div>}
            <Button type="submit">Submit</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
