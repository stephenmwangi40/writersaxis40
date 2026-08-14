import { useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  deleteDoc,
  addDoc,
  getDocs,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db as firestore } from "../../../lib/firebase";
import { cols } from "../../../lib/db";
import Button from "../../ui/Button";
import { playSendSound, maybePlayForNewIds } from "../../../lib/notificationSound";

function formatTime(ts) {
  try {
    if (ts == null || ts === "") return "";
    let d;
    if (typeof ts?.toDate === "function") d = ts.toDate();
    else if (typeof ts?.seconds === "number") d = new Date(ts.seconds * 1000);
    else if (typeof ts === "number") d = new Date(ts);
    else d = new Date(ts);
    if (!d || Number.isNaN(d.getTime())) return "";
    return d.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function WriterLiveChat({ chats = [] }) {
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState("open"); // open | closed | all
  const bottomRef = useRef(null);
  const msgSoundRef = useRef(new Set());

  const list = useMemo(() => {
    let arr = Array.isArray(chats) ? [...chats] : [];
    if (filter === "open") arr = arr.filter((c) => c.status !== "closed");
    if (filter === "closed") arr = arr.filter((c) => c.status === "closed");
    arr.sort((a, b) => {
      const ta = a.updatedAt?.toMillis?.() || (a.updatedAt ? new Date(a.updatedAt).getTime() : 0);
      const tb = b.updatedAt?.toMillis?.() || (b.updatedAt ? new Date(b.updatedAt).getTime() : 0);
      return tb - ta;
    });
    return arr;
  }, [chats, filter]);

  const open = list.find((c) => c.id === selected) || chats.find((c) => c.id === selected);

  useEffect(() => {
    if (!selected) {
      setMessages([]);
      return;
    }
    const q = query(
      collection(firestore, cols.liveChats, selected, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(
      q,
      (snap) => setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setMessages([])
    );
    // mark admin read
    updateDoc(doc(firestore, cols.liveChats, selected), { unreadAdmin: 0 }).catch(() => {});
    return unsub;
  }, [selected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selected]);

  useEffect(() => {
    const ids = messages.filter((m) => m.from === "visitor").map((m) => m.id);
    maybePlayForNewIds(msgSoundRef, ids);
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !selected || open?.status === "closed") return;
    setSending(true);
    setText("");
    playSendSound();
    try {
      await addDoc(collection(firestore, cols.liveChats, selected, "messages"), {
        from: "admin",
        body,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(firestore, cols.liveChats, selected), {
        lastMessage: body.slice(0, 120),
        lastFrom: "admin",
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

  const closeChat = async (id) => {
    await updateDoc(doc(firestore, cols.liveChats, id), {
      status: "closed",
      updatedAt: serverTimestamp(),
    });
  };

  const reopenChat = async (id) => {
    await updateDoc(doc(firestore, cols.liveChats, id), {
      status: "open",
      updatedAt: serverTimestamp(),
    });
  };

  const deleteChat = async (id) => {
    if (!window.confirm("Delete this chat and all messages permanently?")) return;
    try {
      const msgs = await getDocs(collection(firestore, cols.liveChats, id, "messages"));
      // Firestore batches max 500 ops
      const docs = msgs.docs;
      for (let i = 0; i < docs.length; i += 400) {
        const batch = writeBatch(firestore);
        docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
      await deleteDoc(doc(firestore, cols.liveChats, id));
      if (selected === id) setSelected(null);
    } catch (err) {
      console.error(err);
      alert(
        "Could not delete chat. " +
          (err?.code === "permission-denied"
            ? "Sign in as admin and deploy firestore.rules."
            : err?.message || "Try again.")
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Live chat</h2>
          <p className="text-sm text-slate">Conversations from the site chat widget. Reply, close, or delete.</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-line bg-white p-0.5">
          {["open", "closed", "all"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1 text-xs font-semibold capitalize ${
                filter === f ? "bg-blue text-white" : "text-slate hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-2 lg:col-span-2">
          {list.length === 0 && (
            <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-sm text-slate">
              No {filter === "all" ? "" : filter + " "}chats yet.
            </div>
          )}
          {list.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelected(c.id)}
              className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                selected === c.id ? "border-blue bg-blue-tint" : "border-line bg-white hover:border-blue/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-ink truncate">{c.visitorName || "Visitor"}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {c.status === "closed" && (
                    <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[0.65rem] font-semibold text-slate">
                      Closed
                    </span>
                  )}
                  {(c.unreadAdmin || 0) > 0 && (
                    <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-blue px-1 text-[0.65rem] font-bold text-white">
                      {c.unreadAdmin}
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-0.5 text-xs text-slate truncate">{c.visitorEmail}</div>
              {c.lastMessage && (
                <div className="mt-1 text-sm text-ink-soft line-clamp-1">
                  {c.lastFrom === "admin" ? "You: " : ""}
                  {c.lastMessage}
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3">
          {!open ? (
            <div className="flex h-[420px] items-center justify-center rounded-2xl border border-dashed border-line bg-white text-sm text-slate">
              Select a conversation
            </div>
          ) : (
            <div className="flex h-[min(560px,70vh)] flex-col overflow-hidden rounded-2xl border border-line bg-white">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line px-4 py-3">
                <div>
                  <div className="font-semibold text-ink">{open.visitorName}</div>
                  <a href={`mailto:${open.visitorEmail}`} className="text-xs text-blue hover:underline">
                    {open.visitorEmail}
                  </a>
                </div>
                <div className="flex flex-wrap gap-2">
                  {open.status === "closed" ? (
                    <Button type="button" size="sm" variant="outline" onClick={() => reopenChat(open.id)}>
                      Reopen
                    </Button>
                  ) : (
                    <Button type="button" size="sm" variant="outline" onClick={() => closeChat(open.id)}>
                      Close
                    </Button>
                  )}
                  <Button type="button" size="sm" variant="danger" onClick={() => deleteChat(open.id)}>
                    Delete
                  </Button>
                </div>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto bg-slate-tint/30 px-4 py-3">
                {messages.map((m) => {
                  const mine = m.from === "admin";
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                          mine
                            ? "rounded-br-md bg-ink text-white"
                            : "rounded-bl-md border border-line bg-white text-ink"
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{m.body}</div>
                        <div className={`mt-1 text-[0.65rem] ${mine ? "text-white/60" : "text-slate"}`}>
                          {formatTime(m.createdAt)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {open.status === "closed" ? (
                <div className="border-t border-line px-4 py-3 text-center text-xs text-slate">
                  Chat is closed. Reopen to send a reply.
                </div>
              ) : (
                <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Reply…"
                    className="min-w-0 flex-1 rounded-[10px] border border-line px-3 py-2 text-sm outline-none focus:border-blue"
                  />
                  <Button type="submit" disabled={sending || !text.trim()}>
                    Send
                  </Button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
