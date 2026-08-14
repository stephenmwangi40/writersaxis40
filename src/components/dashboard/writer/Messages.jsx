import { useEffect, useRef, useState } from "react";
import { formatDate } from "../../../lib/dates";
import Button from "../../ui/Button";
import PresenceDot from "../../ui/PresenceDot";
import UserAvatar from "../../ui/UserAvatar";
import { isUserOnline } from "../../../lib/presence";
import { setTyping, subscribeTyping, isTypingFresh } from "../../../lib/typing";

export default function WriterMessages({
  orders,
  customers,
  messages,
  selectedOrder,
  setSelectedOrder,
  onSend,
  onDeleteThread,
}) {
  const [text, setText] = useState("");
  const [typingRaw, setTypingRaw] = useState({ customerTypingAt: 0, writerTypingAt: 0 });
  const [tick, setTick] = useState(0);
  const typingTimer = useRef(null);
  const customer = (id) => customers.find((c) => c.id === id);
  const name = (id) => customer(id)?.name || id;
  const thread = (messages || [])
    .filter((m) => m.orderId === selectedOrder)
    .sort((a, b) => String(a.time || "").localeCompare(String(b.time || "")));

  useEffect(() => {
    if (!selectedOrder) {
      setTypingRaw({ customerTypingAt: 0, writerTypingAt: 0 });
      return;
    }
    return subscribeTyping(selectedOrder, setTypingRaw);
  }, [selectedOrder]);

  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const peerTyping = isTypingFresh(typingRaw.customerTypingAt);

  const emitTyping = (on) => {
    if (!selectedOrder) return;
    setTyping(selectedOrder, "writer", on);
  };

  const onChangeText = (v) => {
    setText(v);
    emitTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => emitTyping(false), 1200);
  };

  const send = () => {
    if (!text.trim() || !selectedOrder) return;
    onSend(selectedOrder, text);
    setText("");
    emitTyping(false);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line px-4 py-3 font-semibold">Orders</div>
        <div className="max-h-[40vh] overflow-y-auto lg:max-h-[60vh]">
          {orders.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setSelectedOrder(o.id)}
              className={`block w-full border-b border-line px-4 py-3 text-left text-sm ${
                selectedOrder === o.id ? "bg-blue-tint" : "hover:bg-slate-tint"
              }`}
            >
              <div className="flex items-center gap-2">
                <UserAvatar user={customer(o.customerId)} size="sm" className="!h-7 !w-7" />
                <div className="min-w-0">
                  <div className="truncate font-medium text-ink">{o.title}</div>
                  <div className="flex items-center gap-2 text-xs text-slate">
                    <span className="truncate">{name(o.customerId)}</span>
                    <PresenceDot online={isUserOnline(customer(o.customerId))} showLabel={false} />
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-h-[320px] flex-col rounded-2xl border border-line bg-white">
        {selectedOrder ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar
                  user={customer(orders.find((o) => o.id === selectedOrder)?.customerId)}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="truncate font-semibold text-ink">
                    {orders.find((o) => o.id === selectedOrder)?.title}
                  </div>
                  <div className="truncate text-xs text-slate">
                    {name(orders.find((o) => o.id === selectedOrder)?.customerId)} · {selectedOrder}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <PresenceDot
                  online={isUserOnline(
                    customer(orders.find((o) => o.id === selectedOrder)?.customerId)
                  )}
                />
                {onDeleteThread && (
                  <button
                    type="button"
                    className="text-xs font-semibold text-danger hover:underline"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Delete all messages in this order chat? This cannot be undone."
                        )
                      ) {
                        onDeleteThread(selectedOrder);
                      }
                    }}
                  >
                    Delete chat
                  </button>
                )}
              </div>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {thread.map((m) => {
                const mine = m.from === "writer";
                const cust = customer(orders.find((o) => o.id === selectedOrder)?.customerId);
                return (
                <div
                  key={m.id}
                  className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : "flex-row"}`}
                >
                  <UserAvatar
                    user={mine ? null : cust}
                    name={mine ? "You" : cust?.name}
                    photoURL={mine ? undefined : cust?.photoURL}
                    avatarId={mine ? undefined : cust?.avatarId}
                    avatarColor={mine ? "#0056b3" : cust?.avatarColor}
                    size="sm"
                  />
                  <div
                    className={`max-w-[75%] rounded-xl px-3.5 py-2.5 text-sm sm:max-w-[85%] ${
                      mine ? "bg-ink text-white" : "bg-slate-tint text-ink"
                    }`}
                  >
                    <p className="break-words">{m.text}</p>
                    <div
                      className={`mt-1 text-[0.7rem] ${
                        mine ? "text-white/70" : "text-slate"
                      }`}
                    >
                      {m.time ? (typeof m.time === "object" ? formatDate(m.time) : m.time) : ""}
                    </div>
                  </div>
                </div>
                );
              })}
              {thread.length === 0 && (
                <p className="text-center text-sm text-slate">No messages yet.</p>
              )}
              {peerTyping && (
                <p className="text-xs italic text-slate">Client is typing…</p>
              )}
            </div>
            <div className="flex flex-col gap-2 border-t border-line p-3 sm:flex-row">
              <input
                value={text}
                onChange={(e) => onChangeText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                onBlur={() => emitTyping(false)}
                placeholder="Reply as writer…"
                className="flex-1 rounded-[10px] border border-line px-3 py-2 text-sm outline-none focus:border-blue"
              />
              <Button size="sm" className="w-full sm:w-auto" onClick={send}>
                Send
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 text-sm text-slate">
            Select an order
          </div>
        )}
      </div>
    </div>
  );
}
