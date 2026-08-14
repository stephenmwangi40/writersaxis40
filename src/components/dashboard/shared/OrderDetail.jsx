import { useState } from "react";
import { sortByDateAsc, formatDate } from "../../../lib/dates";
import Button from "../../ui/Button";
import StatusPill from "./StatusPill";
import UserAvatar from "../../ui/UserAvatar";
import DocumentPanel from "./DocumentPanel";
import { STATUS_LABELS, STATUS_ORDER } from "../../../lib/db";

/** Format deadline string (YYYY-MM-DD, YYYY-MM-DDTHH:mm, or with space) for display */
function formatDeadline(raw) {
  if (!raw) return { date: "—", time: "" };
  const s = String(raw).trim();
  let date = "";
  let time = "";
  if (s.includes("T")) {
    const [d, t] = s.split("T");
    date = d || "";
    time = (t || "").slice(0, 5);
  } else if (s.includes(" ")) {
    const [d, t] = s.split(" ");
    date = d || "";
    time = (t || "").slice(0, 5);
  } else {
    date = s.slice(0, 10);
  }
  return { date: date || "—", time };
}

export default function OrderDetail({
  order,
  customerName,
  messages = [],
  documents = [],
  reviews = [],
  role = "customer",
  onBack,
  onUpdateStatus,
  onSendMessage,
  onUploadDoc,
  onDeleteDoc,
  onRequestRevision,
  onSaveReview,
  onDeleteReview,
  customer = null,
  writerProfile = null,
}) {
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  if (!order) return null;

  const existingReview = (reviews || []).find((r) => r.orderId === order.id);

  const thread = messages
    .filter((m) => m.orderId === order.id)
    .slice()
    .sort((a, b) => sortByDateAsc(a, b, "time"));
  const idx = STATUS_ORDER.indexOf(order.status);
  const mine = role === "writer" ? "writer" : "customer";
  const deadlineParts = formatDeadline(order.deadline);
  const words = order.words || (order.pages || 0) * 275;
  const pages = order.pages || (words ? Math.max(1, Math.round(words / 275)) : 0);
  const levelLabel = (() => {
    if (!order.academicLevel) return null;
    const map = {
      "high-school": "High School",
      college: "College",
      undergraduate: "Undergraduate",
      master: "Master",
      phd: "Ph.D.",
    };
    return map[order.academicLevel] || order.academicLevel;
  })();

  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="text-sm font-semibold text-blue hover:underline">
        ← Back to orders
      </button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate">{order.id}</div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{order.title}</h2>
          <p className="mt-1 text-sm text-slate">
            {order.type}
            {customerName ? ` · ${customerName}` : ""}
            {" · "}
            {words} words
            {" · "}
            Due {deadlineParts.date}
            {deadlineParts.time ? ` ${deadlineParts.time}` : ""}
            {order.timezone ? ` (${order.timezone})` : ""}
            {order.priority ? " · Priority" : ""}
          </p>
        </div>
        <div className="text-right">
          <StatusPill status={order.status} />
          <div className="mt-1 text-lg font-semibold text-ink">${Number(order.price || 0).toFixed(2)}</div>
        </div>
      </div>

      {/* Full order details */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <h3 className="mb-3 text-sm font-semibold text-ink">Order details</h3>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
          <div>
            <dt className="text-xs font-medium text-slate">Order ID</dt>
            <dd className="mt-0.5 font-medium text-ink">{order.id}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate">Service / subject</dt>
            <dd className="mt-0.5 font-medium text-ink">{order.type || "—"}</dd>
          </div>
          {levelLabel && (
            <div>
              <dt className="text-xs font-medium text-slate">Academic level</dt>
              <dd className="mt-0.5 font-medium text-ink">{levelLabel}</dd>
            </div>
          )}
          {customerName && (
            <div>
              <dt className="text-xs font-medium text-slate">Client</dt>
              <dd className="mt-0.5 font-medium text-ink">{customerName}</dd>
            </div>
          )}
          {(order.guestEmail || customer?.email) && (
            <div>
              <dt className="text-xs font-medium text-slate">Email</dt>
              <dd className="mt-0.5 font-medium text-ink break-all">{order.guestEmail || customer?.email}</dd>
            </div>
          )}
          {(order.guestPhone || customer?.phone) && (
            <div>
              <dt className="text-xs font-medium text-slate">Phone</dt>
              <dd className="mt-0.5 font-medium text-ink">{order.guestPhone || customer?.phone}</dd>
            </div>
          )}
          <div>
            <dt className="text-xs font-medium text-slate">Words</dt>
            <dd className="mt-0.5 font-medium text-ink">{words}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate">Pages</dt>
            <dd className="mt-0.5 font-medium text-ink">{pages || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate">Price</dt>
            <dd className="mt-0.5 font-medium text-ink">${Number(order.price || 0).toFixed(2)}</dd>
          </div>
          {order.paymentStatus && (
            <div>
              <dt className="text-xs font-medium text-slate">Payment</dt>
              <dd className="mt-0.5 font-medium capitalize text-ink">
                {order.paymentStatus}
                {order.paymentProvider ? ` · ${order.paymentProvider}` : ""}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-xs font-medium text-slate">Deadline date</dt>
            <dd className="mt-0.5 font-medium text-ink">{deadlineParts.date}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate">Deadline time</dt>
            <dd className="mt-0.5 font-medium text-ink">{deadlineParts.time || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate">Client time zone</dt>
            <dd className="mt-0.5 font-medium text-ink">{order.timezone || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate">Priority</dt>
            <dd className="mt-0.5 font-medium text-ink">{order.priority ? "Yes (+25%)" : "No"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate">Status</dt>
            <dd className="mt-0.5 font-medium text-ink">{STATUS_LABELS[order.status] || order.status}</dd>
          </div>
          {order.createdAt && (
            <div>
              <dt className="text-xs font-medium text-slate">Created</dt>
              <dd className="mt-0.5 font-medium text-ink">{formatDate(order.createdAt)}</dd>
            </div>
          )}
          {order.updatedAt && (
            <div>
              <dt className="text-xs font-medium text-slate">Last updated</dt>
              <dd className="mt-0.5 font-medium text-ink">{formatDate(order.updatedAt)}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Timeline */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <h3 className="mb-3 text-sm font-semibold text-ink">Progress</h3>
        <div className="ribbon">
          {STATUS_ORDER.map((s, i) => (
            <div key={s} className={`stage ${i < idx ? "done" : ""} ${i === idx ? "current" : ""}`}>
              <div className="bar" />
              <div className="dot" />
              <label>{STATUS_LABELS[s]}</label>
            </div>
          ))}
        </div>
        {role === "writer" && onUpdateStatus && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {STATUS_ORDER.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onUpdateStatus(order.id, s)}
                className={`rounded-lg border px-2.5 py-1 text-[0.7rem] font-medium ${
                  order.status === s ? "border-blue bg-blue-tint text-blue-dark" : "border-line text-slate hover:border-blue"
                }`}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        )}
        {role === "customer" && ["review", "delivered"].includes(order.status) && onRequestRevision && (
          <div className="mt-4">
            <Button size="sm" variant="outline" onClick={() => onRequestRevision(order.id)}>
              Request revision
            </Button>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <h3 className="mb-2 text-sm font-semibold text-ink">Brief / notes</h3>
        {order.notes ? (
          <p className="whitespace-pre-wrap text-sm text-ink-soft">{order.notes}</p>
        ) : (
          <p className="text-sm text-slate">No brief notes provided.</p>
        )}
      </div>

      {/* Messages */}
      <div className="flex min-h-[280px] flex-col rounded-2xl border border-line bg-white">
        <div className="border-b border-line px-4 py-3 font-semibold text-ink">Messages</div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {thread.length === 0 && <p className="text-center text-sm text-slate">No messages yet. Start the thread below.</p>}
          {thread.map((m) => {
            const isMine = m.from === mine;
            const peer = role === "customer" ? writerProfile : customer;
            const meUser = role === "customer" ? customer : writerProfile;
            return (
            <div
              key={m.id}
              className={`flex items-end gap-2 ${isMine ? "flex-row-reverse" : "flex-row"}`}
            >
              <UserAvatar
                user={isMine ? meUser : peer}
                size="sm"
              />
              <div
                className={`max-w-[75%] rounded-xl px-3.5 py-2.5 text-sm sm:max-w-[85%] ${
                  isMine ? "bg-blue text-white" : "bg-slate-tint text-ink"
                }`}
              >
                <p className="break-words">{m.text}</p>
                <div className={`mt-1 text-[0.7rem] ${isMine ? "text-white/70" : "text-slate"}`}>{m.time ? (typeof m.time === "object" ? formatDate(m.time) : m.time) : ""}</div>
              </div>
            </div>
            );
          })}
        </div>
        <div className="flex flex-col gap-2 border-t border-line p-3 sm:flex-row">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && text.trim()) {
                onSendMessage?.(order.id, text);
                setText("");
              }
            }}
            placeholder="Write a message…"
            className="flex-1 rounded-[10px] border border-line px-3 py-2 text-sm outline-none focus:border-blue"
          />
          <Button
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => {
              if (!text.trim()) return;
              onSendMessage?.(order.id, text);
              setText("");
            }}
          >
            Send
          </Button>
        </div>
      </div>

      {/* Review / rating */}
      {["delivered", "review"].includes(order.status) && (
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-semibold text-ink">Rating & review</h3>
          {existingReview ? (
            <div className="space-y-2">
              <div className="flex gap-1 text-amber-500 text-lg">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n}>{n <= (existingReview.rating || 0) ? "★" : "☆"}</span>
                ))}
              </div>
              {existingReview.comment && (
                <p className="text-sm text-ink-soft whitespace-pre-wrap">{existingReview.comment}</p>
              )}
              {role === "customer" && (
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    className="text-sm font-medium text-blue hover:underline"
                    onClick={() => {
                      setRating(existingReview.rating || 5);
                      setComment(existingReview.comment || "");
                      onDeleteReview?.(existingReview.id);
                    }}
                  >
                    Edit (remove & re-submit)
                  </button>
                  <button
                    type="button"
                    className="text-sm font-medium text-danger hover:underline"
                    onClick={() => onDeleteReview?.(existingReview.id)}
                  >
                    Delete review
                  </button>
                </div>
              )}
            </div>
          ) : role === "customer" ? (
            <div className="space-y-3">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className={`text-2xl leading-none ${n <= rating ? "text-amber-500" : "text-slate-300"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience (optional)"
                className="w-full rounded-[10px] border border-line px-3.5 py-2.5 text-sm outline-none focus:border-blue"
              />
              <Button
                size="sm"
                onClick={() => {
                  onSaveReview?.({
                    orderId: order.id,
                    rating,
                    comment: comment.trim(),
                  });
                  setComment("");
                  setRating(5);
                }}
              >
                Submit review
              </Button>
            </div>
          ) : (
            <p className="text-sm text-slate">No customer review yet.</p>
          )}
        </div>
      )}

      {/* Documents */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <DocumentPanel
          orderId={order.id}
          documents={documents}
          role={role}
          onUpload={onUploadDoc}
          onDelete={onDeleteDoc}
        />
      </div>
    </div>
  );
}
