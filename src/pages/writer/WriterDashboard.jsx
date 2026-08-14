import { useState, useMemo, useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import DashboardShell from "../../components/dashboard/DashboardShell";
import { useApp } from "../../context/AppContext";
import WriterOverview from "../../components/dashboard/writer/Overview";
import WriterOrders from "../../components/dashboard/writer/Orders";
import WriterCustomers from "../../components/dashboard/writer/Customers";
import WriterEarnings from "../../components/dashboard/writer/Earnings";
import WriterMessages from "../../components/dashboard/writer/Messages";
import WriterSettings from "../../components/dashboard/writer/Settings";
import WriterSupport from "../../components/dashboard/writer/Support";
import WriterRecovery from "../../components/dashboard/writer/Recovery";
import WriterBlogs from "../../components/dashboard/writer/Blogs";
import WriterSamples from "../../components/dashboard/writer/Samples";
import WriterContacts from "../../components/dashboard/writer/Contacts";
import WriterPages from "../../components/dashboard/writer/Pages";
import WriterReviews from "../../components/dashboard/writer/Reviews";
import WriterFaqs from "../../components/dashboard/writer/Faqs";
import WriterLiveChat from "../../components/dashboard/writer/LiveChat";
import WriterNotifications from "../../components/dashboard/writer/Notifications";
import { priceFromWords, getRateForLevel, seedDB, saveDB, deleteDocument, cols, createDoc, publishPublicWriterProfile, subscribePublicWriterProfile } from "../../lib/db";
import { notifyAdmin } from "../../lib/notify";
import { maybePlayForNewIds, playSendSound } from "../../lib/notificationSound";
import { formatDate } from "../../lib/dates";
import { isUserOnline } from "../../lib/presence";
import PresenceDot from "../../components/ui/PresenceDot";

const NAV = [
  { id: "overview", label: "Overview", short: "Home", icon: "▤" },
  { id: "orders", label: "Orders", short: "Orders", icon: "▢" },
  { id: "customers", label: "Customers", short: "Clients", icon: "◍" },
  { id: "messages", label: "Messages", short: "Chat", icon: "✉" },
];
const MORE = [
  { id: "notifications", label: "Notifications", icon: "🔔" },
  { id: "reviews", label: "Ratings", icon: "★" },
  { id: "livechat", label: "Live chat", icon: "💬" },
  { id: "contacts", label: "Contact inbox", icon: "✉" },
  { id: "earnings", label: "Earnings & Payments", icon: "$" },
  { id: "blogs", label: "Blog posts", icon: "✎" },
  { id: "samples", label: "Samples", icon: "▤" },
  { id: "faqs", label: "FAQ", icon: "?" },
  { id: "pages", label: "Policies & legal", icon: "📄" },
  { id: "settings", label: "Settings", icon: "⚙" },
  { id: "support", label: "Support", icon: "❓" },
  { id: "recovery", label: "Recovery", icon: "🔒" },
];

export default function WriterDashboard() {
  const { db, updateDB, isWriterLoggedIn, logoutWriter, ready, profile, authUser, authResolved, updateDocument, pricing, updatePricing, setPresenceMode, patchProfile } = useApp();
  const [view, setView] = useState("overview");
  const [publicWriter, setPublicWriter] = useState(null);
  useEffect(() => {
    return subscribePublicWriterProfile((doc) => setPublicWriter(doc));
  }, []);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [dismissed, setDismissed] = useState(() => {
    try {
      const fromLocal = JSON.parse(localStorage.getItem("inkwell_dismissed_admin") || "[]");
      const fromSession = JSON.parse(sessionStorage.getItem("inkwell_dismissed_admin") || "[]");
      const merged = [...new Set([...(fromLocal || []), ...(fromSession || [])])];
      localStorage.setItem("inkwell_dismissed_admin", JSON.stringify(merged));
      return new Set(merged);
    } catch {
      return new Set();
    }
  });
  const dismissNotification = (id) => {
    setDismissed((prev) => {
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem("inkwell_dismissed_admin", JSON.stringify([...next]));
      return next;
    });
    // Permanently remove Firestore notification docs when applicable
    if (id && !String(id).startsWith("asg-") && !String(id).startsWith("msg-") && !String(id).startsWith("st-") && !String(id).startsWith("chat-")) {
      updateDB((prev) => ({
        ...prev,
        notifications: (prev.notifications || []).filter((n) => n.id !== id),
      }));
    }
  };

  const allOrders = Array.isArray(db.orders) ? db.orders : [];
  const activeCount = allOrders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
  const liveChatUnread = (db.liveChats || []).filter((c) => c.status !== "closed" && (c.unreadAdmin || 0) > 0).length;
  const nav = NAV.map((n) => (n.id === "orders" ? { ...n, badge: activeCount } : n));
  const more = MORE.map((n) =>
    n.id === "livechat" && liveChatUnread > 0 ? { ...n, badge: liveChatUnread } : n
  );

  const createOrder = (data) => {
    const id = "ORD-" + (1000 + Math.floor(Math.random() * 9000));
    const rate = getRateForLevel(pricing, data.academicLevel);
    const price = data.price ?? priceFromWords(data.words, rate);
    const order = {
      id,
      customerId: data.customerId,
      title: data.title,
      type: data.type,
      pages: data.pages,
      words: data.words,
      academicLevel: data.academicLevel || "undergraduate",
      deadline: data.deadline || new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
      timezone: data.timezone || "",
      price,
      status: data.status || "assigned",
      priority: !!data.priority,
      createdAt: new Date().toISOString().slice(0, 10),
      notes: data.notes || "",
    };
    const fileDocs = (data.files || []).map((f, i) => ({
      id: "doc" + Date.now() + i,
      orderId: id,
      name: f.name,
      size: f.size,
      uploadedBy: data.uploadRole || "writer",
      uploadedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      dataUrl: f.dataUrl || null,
    }));
    updateDB((prev) => ({
      ...prev,
      orders: [...(prev.orders || []), order],
      payments: [
        ...(prev.payments || []),
        {
          id: "PAY-" + Date.now(),
          customerId: data.customerId,
          orderId: id,
          amount: price,
          method: "Visa •••• 4291",
          date: order.createdAt,
          status: "pending",
        },
      ],
      documents: [...(prev.documents || []), ...fileDocs],
    }));
  };

  const updateOrder = (id, patch) => {
    updateDB((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
    if (patch.status === "revision") {
      const o = db.orders.find((x) => x.id === id);
      notifyAdmin({
        type: "revision",
        subject: `Revision requested: ${o?.title || id}`,
        message: `Order ${id} moved to revision.`,
        meta: { orderId: id },
      });
    }
  };


  const deleteOrder = (id) => {
    updateDB((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== id),
      payments: prev.payments.filter((p) => p.orderId !== id),
      messages: (prev.messages || []).filter((m) => m.orderId !== id),
    }));
  };

  const createCustomer = (data) => {
    updateDB((prev) => ({
      ...prev,
      customers: [
        ...prev.customers,
        {
          id: "c" + Date.now(),
          name: data.name,
          email: data.email,
          password: data.password || "demo1234",
          company: data.company || "",
          role: "customer",
          joined: new Date().toISOString().slice(0, 10),
          avatarColor: "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0"),
        },
      ],
    }));
  };

  const updateCustomer = (id, patch) => {
    updateDB((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const deleteCustomer = async (id) => {
    if (!id) return;
    // Optimistic local filter + hard delete from Firestore users
    const removed = (db.customers || []).find((c) => c.id === id);
    updateDB((prev) => ({
      ...prev,
      customers: (prev.customers || []).filter((c) => c.id !== id),
    }));
    try {
      await deleteDocument(cols.users, id);
    } catch (err) {
      console.error("Failed to delete customer", err);
      alert(
        "Could not remove this customer from the database. " +
          (err?.code === "permission-denied"
            ? "You need admin permissions."
            : err?.message || "Try again.")
      );
      // rollback if we still have the record
      if (removed) {
        updateDB((prev) => ({
          ...prev,
          customers: [...(prev.customers || []), removed],
        }));
      }
    }
  };

  const deleteMessageThread = async (orderId) => {
    if (!orderId) return;
    const toRemove = (db.messages || []).filter((m) => m.orderId === orderId);
    // Optimistic UI
    updateDB((prev) => ({
      ...prev,
      messages: (prev.messages || []).filter((m) => m.orderId !== orderId),
    }));
    const failures = [];
    for (const m of toRemove) {
      try {
        await deleteDocument(cols.messages, m.id);
      } catch (err) {
        console.error("Failed to delete message", m.id, err);
        failures.push(m);
      }
    }
    if (failures.length) {
      alert(
        `Could not delete ${failures.length} message(s). ` +
          (failures[0]?.code === "permission-denied" || failures[0]
            ? "Check you are signed in as admin and Firestore rules allow message deletes."
            : "")
      );
      // put back failed ones
      updateDB((prev) => ({
        ...prev,
        messages: [...(prev.messages || []), ...failures],
      }));
    }
  };

  const sendMessage = (orderId, text) => {
    if (!text?.trim()) return;
    playSendSound();
    updateDB((prev) => ({
      ...prev,
      messages: [
        ...(prev.messages || []),
        { id: "m" + Date.now(), orderId, from: "writer", text: text.trim(), time: new Date().toISOString().slice(0, 16).replace("T", " ") },
      ],
    }));
  };

  const saveAuth = (auth) => {
    updateDB((prev) => ({ ...prev, writerAuth: auth }));
  };

  const addTicket = ({ subject, body }) => {
    const id = "t" + Date.now();
    const ticket = {
      id,
      subject,
      body,
      from: "writer",
      fromName: "Admin Desk",
      fromEmail: "writersaxis1@gmail.com",
      read: true,
      reply: "",
      createdAt: new Date().toISOString(),
      time: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    updateDB((prev) => ({
      ...prev,
      supportTickets: [...(prev.supportTickets || []), ticket],
    }));
  };

  const replyTicket = (id, reply) => {
    updateDB((prev) => ({
      ...prev,
      supportTickets: (prev.supportTickets || []).map((t) =>
        t.id === id ? { ...t, reply, repliedAt: new Date().toISOString(), read: true } : t
      ),
    }));
  };

  const deleteTicket = (id) => {
    updateDB((prev) => ({
      ...prev,
      supportTickets: (prev.supportTickets || []).filter((t) => t.id !== id),
    }));
  };

  const markTicketRead = (id) => {
    updateDB((prev) => ({
      ...prev,
      supportTickets: (prev.supportTickets || []).map((t) => (t.id === id ? { ...t, read: true } : t)),
    }));
  };

  const replyContact = (id, reply) => {
    updateDB((prev) => ({
      ...prev,
      contacts: (prev.contacts || []).map((c) =>
        c.id === id ? { ...c, reply, repliedAt: new Date().toISOString(), read: true } : c
      ),
    }));
  };

  const deleteContact = (id) => {
    updateDB((prev) => ({
      ...prev,
      contacts: (prev.contacts || []).filter((c) => c.id !== id),
    }));
  };

  const markContactRead = (id) => {
    updateDB((prev) => ({
      ...prev,
      contacts: (prev.contacts || []).map((c) => (c.id === id ? { ...c, read: true } : c)),
    }));
  };

  const savePage = (page) => {
    updateDB((prev) => {
      const list = prev.pages || [];
      const idx = list.findIndex((p) => p.id === page.id);
      if (idx >= 0) {
        const next = [...list];
        next[idx] = { ...next[idx], ...page };
        return { ...prev, pages: next };
      }
      return { ...prev, pages: [...list, page] };
    });
  };

  const deletePage = (id) => {
    updateDB((prev) => ({
      ...prev,
      pages: (prev.pages || []).filter((p) => p.id !== id),
    }));
  };

  const updateReview = (id, patch) => {
    updateDB((prev) => ({
      ...prev,
      reviews: (prev.reviews || []).map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const createFaq = (data) => {
    const id = "faq" + Date.now();
    updateDB((prev) => ({
      ...prev,
      faqs: [...(prev.faqs || []), { id, ...data }],
    }));
  };
  const updateFaq = (id, data) => {
    updateDB((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).map((f) => (f.id === id ? { ...f, ...data } : f)),
    }));
  };
  const deleteFaq = (id) => {
    updateDB((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).filter((f) => f.id !== id),
    }));
  };

  const deleteReview = (id) => {
    updateDB((prev) => ({
      ...prev,
      reviews: (prev.reviews || []).filter((r) => r.id !== id),
    }));
  };



  const uploadDoc = (doc) => {
    updateDB((prev) => ({
      ...prev,
      documents: [
        ...(prev.documents || []),
        {
          id: "doc" + Date.now() + Math.floor(Math.random() * 1000),
          orderId: doc.orderId,
          name: doc.name,
          size: doc.size,
          uploadedBy: doc.uploadedBy,
          uploadedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
          dataUrl: doc.dataUrl || null,
        },
      ],
    }));
  };

  const deleteDoc = (id) => {
    updateDB((prev) => ({
      ...prev,
      documents: (prev.documents || []).filter((d) => d.id !== id),
    }));
  };


  const createBlog = (data) => {
    updateDB((prev) => ({
      ...prev,
      blogs: [
        ...(prev.blogs || []),
        { id: "b" + Date.now(), ...data },
      ],
    }));
  };
  const createBlogs = (items) => {
    if (!Array.isArray(items) || items.length === 0) return;
    const base = Date.now();
    updateDB((prev) => ({
      ...prev,
      blogs: [
        ...(prev.blogs || []),
        ...items.map((data, i) => ({ id: "b" + (base + i), ...data })),
      ],
    }));
  };
  const updateBlog = (id, data) => {
    updateDB((prev) => ({
      ...prev,
      blogs: (prev.blogs || []).map((b) => (b.id === id ? { ...b, ...data } : b)),
    }));
  };
  const deleteBlog = (id) => {
    updateDB((prev) => ({
      ...prev,
      blogs: (prev.blogs || []).filter((b) => b.id !== id),
    }));
  };

  const createSample = (data) => {
    updateDB((prev) => ({
      ...prev,
      samples: [
        ...(prev.samples || []),
        { id: "s" + Date.now(), ...data },
      ],
    }));
  };
  const createSamples = (items) => {
    if (!Array.isArray(items) || items.length === 0) return;
    const base = Date.now();
    updateDB((prev) => ({
      ...prev,
      samples: [
        ...(prev.samples || []),
        ...items.map((data, i) => ({ id: "s" + (base + i), ...data })),
      ],
    }));
  };
  const updateSample = (id, data) => {
    updateDB((prev) => ({
      ...prev,
      samples: (prev.samples || []).map((s) => (s.id === id ? { ...s, ...data } : s)),
    }));
  };
  const deleteSample = (id) => {
    updateDB((prev) => ({
      ...prev,
      samples: (prev.samples || []).filter((s) => s.id !== id),
    }));
  };


  const notificationItems = useMemo(() => {
    const safeTime = (v) => {
      if (v == null || v === "") return "";
      if (typeof v === "string") return v;
      return formatDate(v);
    };
    const items = [];
    (db.orders || []).filter((o) => o.status === "assigned").forEach((o) => {
      items.push({
        id: "asg-" + o.id,
        title: "Order assigned",
        body: (o.title || o.id || "Order") + " · $" + (Number(o.price) || 0).toFixed(2),
        time: safeTime(o.createdAt),
        view: "orders",
      });
    });
    (db.messages || [])
      .filter((m) => m.from === "customer")
      .slice(-12)
      .reverse()
      .forEach((m) => {
        items.push({
          id: "msg-" + m.id,
          title: "Client message",
          body: typeof m.text === "string" ? m.text : String(m.text || ""),
          time: safeTime(m.time || m.createdAt),
          view: "messages",
        });
      });
    (db.liveChats || [])
      .filter((c) => c.status !== "closed" && (c.unreadAdmin || 0) > 0)
      .forEach((c) => {
        items.push({
          id: "chat-" + c.id,
          title: "Live chat: " + (c.visitorName || "Visitor"),
          body: typeof c.lastMessage === "string" ? c.lastMessage : "New conversation",
          time: safeTime(c.updatedAt || c.createdAt),
          view: "livechat",
        });
      });
    (db.notifications || [])
      .filter((n) => !n.read)
      .slice(-15)
      .reverse()
      .forEach((n) => {
        items.push({
          id: n.id,
          title: n.subject || n.type || "Notification",
          body: typeof n.message === "string" ? n.message : String(n.message || ""),
          time: safeTime(n.createdAt),
          view: n.type === "contact" ? "contacts" : "notifications",
        });
      });
    return items;
  }, [db.orders, db.messages, db.liveChats, db.notifications]);

  const notifIdsRef = useRef(new Set());
  useEffect(() => {
    const active = notificationItems
      .filter((n) => !dismissed.has(n.id))
      .map((n) => n.id);
    maybePlayForNewIds(notifIdsRef, active);
  }, [notificationItems, dismissed]);

  const msgRecvRef = useRef(new Set());
  useEffect(() => {
    const ids = (db.messages || [])
      .filter((m) => m.from === "customer")
      .map((m) => m.id);
    maybePlayForNewIds(msgRecvRef, ids);
  }, [db.messages]);

  const chatSoundRef = useRef(new Set());
  useEffect(() => {
    const ids = (db.liveChats || [])
      .filter((c) => c.status !== "closed" && (c.unreadAdmin || 0) > 0)
      .map((c) => `${c.id}:${c.unreadAdmin}:${c.lastMessage || ""}`);
    maybePlayForNewIds(chatSoundRef, ids);
  }, [db.liveChats]);


  // Auth gates AFTER all hooks
  if (!authResolved || (authUser && !profile)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-tint text-slate">
        Loading your desk…
      </div>
    );
  }
  if (!isWriterLoggedIn) {
    return <Navigate to="/writer-login" replace />;
  }

  const q = search.trim().toLowerCase();
  const filteredOrders = q
    ? (db.orders || []).filter(
        (o) =>
          (o.title || "").toLowerCase().includes(q) ||
          (o.id || "").toLowerCase().includes(q) ||
          (o.type || "").toLowerCase().includes(q) ||
          (o.status || "").toLowerCase().includes(q)
      )
    : db.orders || [];
  const filteredCustomers = q
    ? (db.customers || []).filter(
        (c) =>
          (c.name || "").toLowerCase().includes(q) ||
          (c.email || "").toLowerCase().includes(q) ||
          (c.company || "").toLowerCase().includes(q)
      )
    : db.customers || [];

  return (
    <DashboardShell
      brand="Writer Desk"
      navItems={nav}
      moreItems={more}
      active={view}
      onNav={setView}
      userName={profile?.name || profile?.displayName || profile?.username || "Admin Writer"}
      userSub={profile?.presenceMode === "offline" ? "Appearing offline" : "Desk online"}
      avatarColor="#0056b3"
      avatarUrl={profile?.photoURL || ""}
      onLogout={async () => {
        await logoutWriter();
      }}
      searchPlaceholder="Search orders, customers..."
      notificationCount={notificationItems.filter((n) => !dismissed.has(n.id)).length}
      notifications={notificationItems.filter((n) => !dismissed.has(n.id))}
      onDismissNotification={dismissNotification}
      searchValue={search}
      onSearchChange={setSearch}
      onNotifications={() => setView("notifications")}
      promo={{ title: "Writer tip", body: "Reply within 2 hours to keep your response-rate badge." }}
    >
      {view === "overview" && (
        <WriterOverview
          orders={db.orders || []}
          customers={db.customers || []}
          payments={db.payments || []}
          onOpenOrders={() => setView("orders")}
        />
      )}
      {view === "orders" && (
        <WriterOrders
          orders={filteredOrders}
          customers={db.customers}
          documents={db.documents || []}
          messages={db.messages || []}
          reviews={db.reviews || []}
          onCreate={createOrder}
          onUpdate={updateOrder}
          onDelete={deleteOrder}
          onMessage={(id) => { setSelectedOrder(id); setView("messages"); }}
          onUploadDoc={uploadDoc}
          onDeleteDoc={deleteDoc}
          onSendMessage={sendMessage}
        />
      )}
      {view === "customers" && (
        <WriterCustomers customers={filteredCustomers} orders={db.orders} onCreate={createCustomer} onUpdate={updateCustomer} onDelete={deleteCustomer} />
      )}
      {view === "earnings" && <WriterEarnings payments={db.payments} customers={db.customers} orders={db.orders} />}
      {view === "messages" && (
        <WriterMessages
          orders={db.orders}
          customers={db.customers}
          messages={db.messages}
          selectedOrder={selectedOrder}
          setSelectedOrder={setSelectedOrder}
          onSend={sendMessage}
          onDeleteThread={deleteMessageThread}
        />
      )}
      {view === "settings" && (
        <WriterSettings
          writerAuth={db.writerAuth}
          profile={profile}
          pricing={pricing || db.pricing}
          presenceMode={profile?.presenceMode || "auto"}
          onSetPresenceMode={setPresenceMode}
          onSaveAuth={saveAuth}
          onSavePricing={updatePricing}
          onToggleMfa={async (enabled) => {
            if (!profile?.id) throw new Error("No profile loaded");
            await updateDocument("users", profile.id, { mfaEnabled: enabled });
          }}
          onSavePhoto={async (photoURL) => {
            const url = photoURL || "";
            // Optimistic UI first — sidebar updates even if network is slow
            patchProfile?.({ photoURL: url });
            const uid = profile?.id || authUser?.uid;
            if (!uid) throw new Error("No profile loaded — sign in again.");
            await updateDocument("users", uid, { photoURL: url });
            // Public marketing profile (name + photo) for /writers and clients
            try {
              await publishPublicWriterProfile({
                photoURL: url,
                name: profile?.name || profile?.displayName || profile?.username || publicWriter?.name || "Writer",
              });
            } catch (e) {
              console.warn("publicWriter publish failed", e);
            }
          }}
          onSaveProfile={async (fields) => {
            if (!profile?.id) throw new Error("No profile loaded");
            const userPayload = {};
            if (fields?.name != null) userPayload.name = String(fields.name).trim();
            if (fields?.displayName != null) userPayload.displayName = String(fields.displayName).trim();
            if (Object.keys(userPayload).length) {
              patchProfile?.(userPayload);
              await updateDocument("users", profile.id, userPayload);
            }
            try {
              await publishPublicWriterProfile({
                name: fields?.name || userPayload.name || profile?.name || "Writer",
                photoURL: fields?.photoURL != null ? fields.photoURL : (profile?.photoURL || ""),
                specialty: fields?.specialty,
                bio: fields?.bio,
                location: fields?.location,
                languages: fields?.languages,
                experience: fields?.experience,
                rating: fields?.rating,
                orders: fields?.orders,
                title: fields?.title,
              });
            } catch (e) {
              console.warn("publicWriter publish failed", e);
              throw e;
            }
          }}
          publicWriter={publicWriter}
          onResetDemo={() => {
            const seeded = seedDB();
            seeded.session = { ...db.session, writerIn: true };
            saveDB(seeded);
            updateDB(() => seeded);
          }}
        />
      )}
      {view === "support" && (
        <WriterSupport
          tickets={db.supportTickets || []}
          onSubmit={addTicket}
          onReply={replyTicket}
          onDelete={deleteTicket}
          onMarkRead={markTicketRead}
        />
      )}
      {view === "recovery" && <WriterRecovery />}
      {view === "livechat" && (
        <WriterLiveChat chats={db.liveChats || []} />
      )}
      {view === "contacts" && (
        <WriterContacts
          contacts={db.contacts || []}
          onReply={replyContact}
          onDelete={deleteContact}
          onMarkRead={markContactRead}
        />
      )}
      {view === "faqs" && (
        <WriterFaqs
          faqs={db.faqs || []}
          onCreate={createFaq}
          onUpdate={updateFaq}
          onDelete={deleteFaq}
        />
      )}
      {view === "pages" && (
        <WriterPages pages={db.pages || []} onSave={savePage} onDelete={deletePage} />
      )}
      {view === "reviews" && (
        <WriterReviews
          reviews={Array.isArray(db.reviews) ? db.reviews : []}
          orders={Array.isArray(db.orders) ? db.orders : []}
          customers={Array.isArray(db.customers) ? db.customers : []}
          onUpdate={updateReview}
          onDelete={deleteReview}
        />
      )}
      {view === "notifications" && (
        <WriterNotifications
          items={notificationItems}
          dismissed={dismissed}
          onDismiss={dismissNotification}
          onOpen={setView}
        />
      )}

      {view === "blogs" && (
        <WriterBlogs blogs={db.blogs || []} onCreate={createBlog} onBulkCreate={createBlogs} onUpdate={updateBlog} onDelete={deleteBlog} />
      )}
      {view === "samples" && (
        <WriterSamples samples={db.samples || []} onCreate={createSample} onBulkCreate={createSamples} onUpdate={updateSample} onDelete={deleteSample} />
      )}
    </DashboardShell>
  );
}
