import { useEffect, useRef, useState } from "react";
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  addDoc,
} from "firebase/firestore";
import { db as firestore } from "../../lib/firebase";
import { cols } from "../../lib/db";
import { notifyAdmin } from "../../lib/notify";
import { maybePlayForNewIds, playSendSound } from "../../lib/notificationSound";

const SESSION_KEY = "inkwell_live_chat_id";

export default function FloatingChat() {
  const [open, setOpen] = useState(false);
  const [chatId, setChatId] = useState(() => {
    try {
      return localStorage.getItem(SESSION_KEY) || null;
    } catch {
      return null;
    }
  });
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const msgSoundRef = useRef(new Set());

  // Listen to chat doc
  useEffect(() => {
    if (!chatId) {
      setChat(null);
      return;
    }
    const unsub = onSnapshot(
      doc(firestore, cols.liveChats, chatId),
      (snap) => {
        if (snap.exists()) setChat({ id: snap.id, ...snap.data() });
        else {
          setChat(null);
          setChatId(null);
          try {
            localStorage.removeItem(SESSION_KEY);
          } catch {}
        }
      },
      () => {}
    );
    return unsub;
  }, [chatId]);

  // Listen to messages subcollection
  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      return;
    }
    const q = query(
      collection(firestore, cols.liveChats, chatId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => setMessages([])
    );
    return unsub;
  }, [chatId]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    const adminIds = messages.filter((m) => m.from === "admin").map((m) => m.id);
    maybePlayForNewIds(msgSoundRef, adminIds);
  }, [messages]);

  const closed = chat?.status === "closed";

  const startChat = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setStarting(true);
    try {
      const id = "chat_" + Date.now();
      await setDoc(doc(firestore, cols.liveChats, id), {
        id,
        visitorName: name.trim(),
        visitorEmail: email.trim().toLowerCase(),
        status: "open",
        lastMessage: "",
        lastFrom: "",
        unreadAdmin: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      try {
        localStorage.setItem(SESSION_KEY, id);
      } catch {}
      setChatId(id);
      await notifyAdmin({
        type: "contact",
        subject: `Live chat started: ${name.trim()}`,
        message: `${name.trim()} (${email.trim()}) opened a live chat.`,
        meta: { email: email.trim(), chatId: id },
      });
    } catch (err) {
      console.error(err);
      alert("Could not start chat. Please try again or use the Contact page.");
    } finally {
      setStarting(false);
    }
  };

  const send = async (e) => {
    e?.preventDefault?.();
    const body = text.trim();
    if (!body || !chatId || closed) return;
    setSending(true);
    setText("");
    playSendSound();
    try {
      await addDoc(collection(firestore, cols.liveChats, chatId, "messages"), {
        from: "visitor",
        body,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(firestore, cols.liveChats, chatId), {
        lastMessage: body.slice(0, 120),
        lastFrom: "visitor",
        unreadAdmin: (chat?.unreadAdmin || 0) + 1,
        updatedAt: serverTimestamp(),
        status: "open",
      });
    } catch (err) {
      console.error(err);
      setText(body);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (ts) => {
    try {
      if (ts == null || ts === "") return "";
      let d;
      if (typeof ts?.toDate === "function") d = ts.toDate();
      else if (typeof ts?.seconds === "number") d = new Date(ts.seconds * 1000);
      else if (typeof ts === "number") d = new Date(ts);
      else d = new Date(ts);
      if (!d || Number.isNaN(d.getTime())) return "";
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  return (
    <>
      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-[80] flex h-14 w-14 items-center justify-center rounded-full bg-ink text-white shadow-lg transition hover:bg-blue focus:outline-none focus:ring-2 focus:ring-blue/40"
        aria-label={open ? "Close chat" : "Open chat"}
      >
        {open ? (
          <span className="text-2xl leading-none">×</span>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H12l-4.5 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5v-7Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed bottom-[5.25rem] right-5 z-[80] flex h-[min(520px,70vh)] w-[min(360px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-line bg-ink px-4 py-3 text-white">
            <div>
              <div className="text-sm font-semibold tracking-tight">Writers Axis</div>
              <div className="text-[0.7rem] text-white/70">
                {closed ? "Chat closed" : "We typically reply within minutes"}
              </div>
            </div>
            <button
              type="button"
              className="rounded-lg px-2 py-1 text-lg leading-none text-white/80 hover:bg-white/10 hover:text-white"
              onClick={() => setOpen(false)}
              aria-label="Minimize"
            >
              ×
            </button>
          </div>

          {!chatId ? (
            <form onSubmit={startChat} className="flex flex-1 flex-col gap-3 p-4">
              <p className="text-sm text-ink-soft">
                Say hello — leave your name and email so we can follow up if you step away.
              </p>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-[10px] border border-line px-3 py-2 text-sm outline-none focus:border-blue"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-[10px] border border-line px-3 py-2 text-sm outline-none focus:border-blue"
                  placeholder="you@company.com"
                />
              </div>
              <button
                type="submit"
                disabled={starting}
                className="mt-auto rounded-[10px] bg-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-dark disabled:opacity-60"
              >
                {starting ? "Starting…" : "Start conversation"}
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 space-y-2.5 overflow-y-auto bg-slate-tint/40 px-3 py-3">
                {messages.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate">
                    You’re connected. Send a message to begin.
                  </p>
                )}
                {messages.map((m) => {
                  const mine = m.from === "visitor";
                  return (
                    <div
                      key={m.id}
                      className={`flex ${mine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                          mine
                            ? "rounded-br-md bg-blue text-white"
                            : "rounded-bl-md border border-line bg-white text-ink"
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{m.body}</div>
                        <div
                          className={`mt-1 text-[0.65rem] ${
                            mine ? "text-white/70" : "text-slate"
                          }`}
                        >
                          {formatTime(m.createdAt)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {closed ? (
                <div className="border-t border-line bg-white px-4 py-3 text-center text-xs text-slate">
                  This chat was closed by the desk.{" "}
                  <button
                    type="button"
                    className="font-semibold text-blue hover:underline"
                    onClick={() => {
                      setChatId(null);
                      setChat(null);
                      setMessages([]);
                      try {
                        localStorage.removeItem(SESSION_KEY);
                      } catch {}
                    }}
                  >
                    Start a new one
                  </button>
                </div>
              ) : (
                <form onSubmit={send} className="flex gap-2 border-t border-line bg-white p-2.5">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a message…"
                    className="min-w-0 flex-1 rounded-[10px] border border-line px-3 py-2 text-sm outline-none focus:border-blue"
                  />
                  <button
                    type="submit"
                    disabled={sending || !text.trim()}
                    className="rounded-[10px] bg-ink px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue disabled:opacity-50"
                  >
                    Send
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
