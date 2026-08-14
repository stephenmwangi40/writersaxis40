import { useState, useMemo, useEffect, useRef } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import DashboardShell from "../../components/dashboard/DashboardShell";
import { useApp } from "../../context/AppContext";
import { formatDate } from "../../lib/dates";
import CustomerOverview from "../../components/dashboard/customer/Overview";
import CustomerOrders from "../../components/dashboard/customer/Orders";
import CustomerPayments from "../../components/dashboard/customer/Payments";
import CustomerMessages from "../../components/dashboard/customer/Messages";
import CustomerProfile from "../../components/dashboard/customer/Profile";
import CustomerSupport from "../../components/dashboard/customer/Support";
import CustomerPolicies from "../../components/dashboard/customer/Policies";
import { priceFromWords, getRateForLevel } from "../../lib/db";
import { notifyAdmin, sendCustomerOrderPlacedEmail } from "../../lib/notify";
import { maybePlayForNewIds, playSendSound, playNotificationSound } from "../../lib/notificationSound";
import { isUserOnline } from "../../lib/presence";
import PresenceDot from "../../components/ui/PresenceDot";
import { avatarDataUri } from "../../lib/avatars";

const NAV = [
  { id: "overview", label: "Overview", short: "Home", icon: "▤" },
  { id: "orders", label: "Orders", short: "Orders", icon: "▢" },
  { id: "new", label: "New order", short: "New", icon: "+" },
  { id: "messages", label: "Messages", short: "Chat", icon: "✉" },
];
const MORE = [
  { id: "notifications", label: "Notifications", icon: "🔔" },
  { id: "payments", label: "Payments", icon: "$" },
  { id: "profile", label: "Profile", icon: "◎" },
  { id: "support", label: "Support", icon: "❓" },
  { id: "policies", label: "Policies", icon: "📄" },
];

export default function CustomerDashboard() {
  const { db, updateDB, currentCustomer, isCustomerLoggedIn, logoutCustomer, ready, pricing, staffOnline, authResolved, authUser, profile, users, writerPublicProfile } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState(() => (searchParams.get("new") === "1" ? "new" : "overview"));
  const writerProfile = (() => {
    if (writerPublicProfile?.name || writerPublicProfile?.photoURL) {
      return {
        ...writerPublicProfile,
        name: writerPublicProfile.name || "Writers Axis Writer",
        photoURL: writerPublicProfile.photoURL || "",
      };
    }
    const fromUsers = (users || []).find((u) => u.role === "admin" || u.role === "writer");
    if (fromUsers) {
      return {
        ...fromUsers,
        name: fromUsers.name || fromUsers.displayName || fromUsers.username || "Writers Axis Writer",
        photoURL: fromUsers.photoURL || "",
      };
    }
    return {
      name: "Writers Axis Writer",
      username: "admin",
      photoURL: "",
      role: "writer",
    };
  })();
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setView("new");
      searchParams.delete("new");
      setSearchParams(searchParams, { replace: true });
    }
  }, []);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [dismissed, setDismissed] = useState(() => {
    try {
      const fromLocal = JSON.parse(localStorage.getItem("inkwell_dismissed_customer") || "[]");
      const fromSession = JSON.parse(sessionStorage.getItem("inkwell_dismissed_customer") || "[]");
      const merged = [...new Set([...(fromLocal || []), ...(fromSession || [])])];
      localStorage.setItem("inkwell_dismissed_customer", JSON.stringify(merged));
      return new Set(merged);
    } catch {
      return new Set();
    }
  });
  const dismissNotification = (id) => {
    setDismissed((prev) => {
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem("inkwell_dismissed_customer", JSON.stringify([...next]));
      return next;
    });
  };

  const customerId = currentCustomer?.id;

  const myOrders = useMemo(() => {
    const email = (currentCustomer?.email || "").toLowerCase().trim();
    return (db.orders || []).filter((o) => {
      if (customerId && o.customerId === customerId) return true;
      if (email && (o.guestEmail || "").toLowerCase().trim() === email) return true;
      if (email && (o.customerId || "").toLowerCase() === email) return true;
      return false;
    });
  }, [db.orders, customerId, currentCustomer?.email]);
  const myPayments = useMemo(() => {
    const email = (currentCustomer?.email || "").toLowerCase().trim();
    const orderIds = new Set(myOrders.map((o) => o.id));
    return (db.payments || []).filter((p) => {
      if (customerId && p.customerId === customerId) return true;
      if (email && (p.customerId || "").toLowerCase() === email) return true;
      if (p.orderId && orderIds.has(p.orderId)) return true;
      return false;
    });
  }, [db.payments, customerId, currentCustomer?.email, myOrders]);
  const myMethods = useMemo(
    () => (db.paymentMethods || []).filter((m) => customerId && m.customerId === customerId),
    [db.paymentMethods, customerId]
  );
  const myMessages = useMemo(
    () => (db.messages || []).filter((m) => myOrders.some((o) => o.id === m.orderId)),
    [db.messages, myOrders]
  );

  const createOrder = (data) => {
    const id = "ORD-" + (1000 + Math.floor(Math.random() * 9000));
    const rate = getRateForLevel(pricing, data.academicLevel);
    const price = data.price ?? priceFromWords(data.words, rate);
    const order = {
      id,
      customerId: currentCustomer.id,
      title: data.title,
      type: data.type,
      pages: data.pages,
      words: data.words,
      academicLevel: data.academicLevel || "undergraduate",
      deadline: data.deadline || new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
      timezone: data.timezone || "",
      price,
      status: "assigned",
      priority: !!data.priority,
      createdAt: new Date().toISOString().slice(0, 10),
      notes: data.notes || "",
    };
    const method = myMethods.find((m) => m.default) || myMethods[0];
    const fileDocs = (data.files || []).map((f, i) => ({
      id: "doc" + Date.now() + i,
      orderId: id,
      name: f.name,
      size: f.size,
      uploadedBy: data.uploadRole || "customer",
      uploadedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      dataUrl: f.dataUrl || null,
    }));
    updateDB((prev) => ({
      ...prev,
      orders: [...prev.orders, order],
      payments: [
        ...prev.payments,
        {
          id: "PAY-" + Date.now(),
          customerId: currentCustomer.id,
          orderId: id,
          amount: price,
          method:
            data.payMethod === "crypto"
              ? "Binance / Whop"
              : method
                ? `${method.brand} •••• ${method.last4}`
                : "Card / Whop",
          date: order.createdAt,
          status: "pending",
        },
      ],
      documents: [...(prev.documents || []), ...fileDocs],
    }));
    notifyAdmin({
      type: "order",
      subject: `New order: ${order.title}`,
      message: `Customer ${currentCustomer.name} placed order ${id} (${order.words} words, $${price}).`,
      meta: { orderId: id, customerId: currentCustomer.id, email: currentCustomer.email },
    });
    if (currentCustomer?.email) {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      sendCustomerOrderPlacedEmail({
        order,
        customerEmail: currentCustomer.email,
        siteName: "Writers Axis",
        managerName: "Client Success",
        payCardUrl: origin ? `${origin}/dashboard` : undefined,
        payOtherUrl: origin ? `${origin}/dashboard` : undefined,
      }).catch((e) => console.warn("order email failed", e));
    }
    setView("orders");
    return { id, order };
  };

  const updateOrder = (id, patch) => {
    updateDB((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== id || o.customerId !== currentCustomer.id) return o;
        const next = { ...o, ...patch };
        if (patch.words != null || patch.academicLevel != null) {
          const rate = getRateForLevel(pricing, next.academicLevel);
          next.price = patch.price ?? priceFromWords(next.words, rate);
        }
        return next;
      }),
    }));
  };

  const deleteOrder = (id) => {
    updateDB((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, status: "cancelled" } : o)),
    }));
  };

  const sendMessage = (orderId, text) => {
    if (!text?.trim()) return;
    playSendSound();
    updateDB((prev) => ({
      ...prev,
      messages: [
        ...(prev.messages || []),
        { id: "m" + Date.now(), orderId, from: "customer", text: text.trim(), time: new Date().toISOString().slice(0, 16).replace("T", " ") },
      ],
    }));
    notifyAdmin({
      type: "message",
      subject: `New message on ${orderId}`,
      message: text.trim(),
      meta: { orderId, customerId: currentCustomer.id, email: currentCustomer.email },
    });
  };

  const requestRevision = (orderId) => {
    const note = window.prompt("Revision notes:");
    if (!note) return;
    updateDB((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: "revision" } : o)),
      messages: [
        ...(prev.messages || []),
        { id: "m" + Date.now(), orderId, from: "customer", text: "Revision requested: " + note, time: new Date().toISOString().slice(0, 16).replace("T", " ") },
      ],
    }));
    const o = myOrders.find((x) => x.id === orderId);
    notifyAdmin({
      type: "revision",
      subject: `Revision requested: ${o?.title || orderId}`,
      message: note,
      meta: { orderId, customerId: currentCustomer.id, email: currentCustomer.email },
    });
  };

  const updateProfile = (patch) => {
    const stamped = {
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    updateDB((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id ? { ...c, ...stamped } : c
      ),
      session:
        patch.email && patch.email !== currentCustomer.email
          ? { ...prev.session, customerEmail: patch.email }
          : prev.session,
    }));
  };

  const addMethod = (data) => {
    updateDB((prev) => ({
      ...prev,
      paymentMethods: [
        ...(prev.paymentMethods || []),
        {
          id: "pm" + Date.now(),
          customerId: currentCustomer.id,
          brand: data.brand,
          last4: data.last4,
          exp: data.exp,
          name: data.name,
          default: false,
        },
      ],
    }));
  };

  const removeMethod = (id) => {
    updateDB((prev) => ({
      ...prev,
      paymentMethods: (prev.paymentMethods || []).filter((m) => m.id !== id),
    }));
  };

  const addTicket = ({ subject, body }) => {
    const id = "t" + Date.now();
    const ticket = {
      id,
      subject,
      body,
      from: "customer",
      fromName: currentCustomer.name,
      fromEmail: currentCustomer.email,
      customerId: currentCustomer.id,
      read: false,
      reply: "",
      createdAt: new Date().toISOString(),
      time: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    updateDB((prev) => ({
      ...prev,
      supportTickets: [...(prev.supportTickets || []), ticket],
    }));
    notifyAdmin({
      type: "support",
      subject: `Support: ${subject}`,
      message: body,
      meta: { ticketId: id, email: currentCustomer.email, name: currentCustomer.name },
    });
  };

  const saveReview = ({ orderId, rating, comment }) => {
    const id = "r" + Date.now();
    updateDB((prev) => ({
      ...prev,
      reviews: [
        ...(prev.reviews || []),
        {
          id,
          orderId,
          customerId: currentCustomer.id,
          rating,
          comment: comment || "",
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    notifyAdmin({
      type: "review",
      subject: `New review (${rating}★) on ${orderId}`,
      message: comment || "(no comment)",
      meta: { orderId, rating, customerId: currentCustomer.id },
    });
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


  const notificationItems = useMemo(() => {
    const safeTime = (v) => {
      if (v == null || v === "") return "";
      if (typeof v === "string") return v;
      return formatDate(v);
    };
    const items = [];
    myOrders.filter((o) => ["review", "delivered"].includes(o.status)).forEach((o) => {
      items.push({
        id: "st-" + o.id,
        title: o.status === "review" ? "Draft ready for review" : "Order delivered",
        body: typeof o.title === "string" ? o.title : String(o.title || o.id || ""),
        time: safeTime(o.deadline || o.createdAt),
        view: "orders",
      });
    });
    (db.messages || [])
      .filter((m) => m.from === "writer" && myOrders.some((o) => o.id === m.orderId))
      .slice(-8)
      .reverse()
      .forEach((m) => {
        items.push({
          id: "msg-" + m.id,
          title: "Message from writer",
          body: typeof m.text === "string" ? m.text : String(m.text || ""),
          time: safeTime(m.time || m.createdAt),
          view: "messages",
        });
      });
    return items;
  }, [myOrders, db.messages]);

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
      .filter((m) => m.from === "writer")
      .map((m) => m.id);
    maybePlayForNewIds(msgRecvRef, ids);
  }, [db.messages]);


  // Auth gates AFTER all hooks (Rules of Hooks)
  // Wait for profile while Firebase user is present (avoids bounce back to login after sign-in)
  if (!authResolved || (authUser && !profile)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-tint text-slate">
        Loading your account…
      </div>
    );
  }
  if (!isCustomerLoggedIn || !currentCustomer) {
    return <Navigate to="/login" replace />;
  }

  const sq = search.trim().toLowerCase();
  const filteredMyOrders = sq
    ? myOrders.filter(
        (o) =>
          (o.title || "").toLowerCase().includes(sq) ||
          (o.id || "").toLowerCase().includes(sq) ||
          (o.type || "").toLowerCase().includes(sq) ||
          (o.status || "").toLowerCase().includes(sq)
      )
    : myOrders;

  return (
    <DashboardShell
      brand="Client Desk"
      navItems={NAV}
      moreItems={MORE}
      active={view}
      onNav={setView}
      userName={currentCustomer.name}
      userSub={`${currentCustomer.email} · Desk ${staffOnline ? "online" : "offline"}`}
      avatarColor={currentCustomer.avatarColor}
      avatarUrl={currentCustomer.avatarId ? avatarDataUri(currentCustomer.avatarId) : ""}
      onLogout={logoutCustomer}
      searchPlaceholder="Search your orders..."
      searchValue={search}
      onSearchChange={setSearch}
      notificationCount={notificationItems.filter((n) => !dismissed.has(n.id)).length}
      notifications={notificationItems.filter((n) => !dismissed.has(n.id))}
      onDismissNotification={dismissNotification}
      onNotifications={() => setView("notifications")}
    >
      {view === "overview" && (
        <CustomerOverview
          writerProfile={writerProfile}
          staffOnline={staffOnline}
          orders={myOrders}
          payments={myPayments}
          messages={myMessages}
          onNew={() => setView("new")}
          onOrders={() => setView("orders")}
        />
      )}
      {view === "orders" && (
        <CustomerOrders
          customer={currentCustomer}
          writerProfile={writerProfile}
          orders={filteredMyOrders}
          documents={db.documents || []}
          messages={db.messages || []}
          reviews={(db.reviews || []).filter((r) => r.customerId === currentCustomer.id)}
          onCreate={createOrder}
          onUpdate={updateOrder}
          onDelete={deleteOrder}
          onMessage={(id) => { setSelectedOrder(id); setView("messages"); }}
          onRevision={requestRevision}
          onUploadDoc={uploadDoc}
          onDeleteDoc={deleteDoc}
          onSendMessage={sendMessage}
          onSaveReview={saveReview}
          onDeleteReview={deleteReview}
        />
      )}
      {view === "new" && (
        <CustomerOrders
          customer={currentCustomer}
          writerProfile={writerProfile}
          orders={myOrders}
          forceCreate
          documents={db.documents || []}
          messages={db.messages || []}
          reviews={(db.reviews || []).filter((r) => r.customerId === currentCustomer.id)}
          onCreate={(data) => { createOrder(data); setView("orders"); }}
          onUpdate={updateOrder}
          onDelete={deleteOrder}
          onMessage={(id) => { setSelectedOrder(id); setView("messages"); }}
          onRevision={requestRevision}
          onUploadDoc={uploadDoc}
          onDeleteDoc={deleteDoc}
          onSendMessage={sendMessage}
          onSaveReview={saveReview}
          onDeleteReview={deleteReview}
        />
      )}
      {view === "payments" && (
        <CustomerPayments
          payments={myPayments}
          methods={myMethods}
          customer={currentCustomer}
          onAddMethod={addMethod}
          onRemoveMethod={removeMethod}
        />
      )}
      {view === "messages" && (
        <CustomerMessages
          orders={myOrders}
          customers={[currentCustomer]}
          messages={db.messages}
          selectedOrder={selectedOrder}
          setSelectedOrder={setSelectedOrder}
          onSend={sendMessage}
          staffOnline={!!staffOnline}
          writerProfile={writerProfile}
          customer={currentCustomer}
        />
      )}
      {view === "profile" && <CustomerProfile customer={currentCustomer} onUpdate={updateProfile} />}
      {view === "support" && (
        <CustomerSupport
          tickets={(db.supportTickets || []).filter(
            (t) => t.customerId === currentCustomer.id || t.fromEmail === currentCustomer.email
          )}
          onSubmit={addTicket}
        />
      )}
      
      {view === "notifications" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-ink">Notifications</h2>
            {notificationItems.some((n) => !dismissed.has(n.id)) && (
              <button type="button" className="text-sm font-medium text-blue hover:underline" onClick={() => notificationItems.forEach((n) => dismissNotification(n.id))}>
                Clear all
              </button>
            )}
          </div>
          <div className="space-y-2">
            {notificationItems.filter((n) => !dismissed.has(n.id)).length === 0 ? (
              <p className="rounded-xl border border-line bg-white p-6 text-sm text-slate">You&apos;re all caught up.</p>
            ) : (
              notificationItems.filter((n) => !dismissed.has(n.id)).map((n) => (
                <div key={n.id} className="flex items-start gap-3 rounded-xl border border-line bg-white p-4 text-sm">
                  <div className="min-w-0 flex-1">
                    <strong className="text-ink">{typeof n.title === "string" ? n.title : String(n.title || "Notification")}</strong>
                    {n.body ? <p className="text-slate">{typeof n.body === "string" ? n.body : String(n.body)}</p> : null}
                    {n.time ? <p className="mt-1 text-xs text-slate">{typeof n.time === "string" ? n.time : formatDate(n.time)}</p> : null}
                  </div>
                  <button type="button" className="text-slate hover:text-danger" aria-label="Dismiss" onClick={() => dismissNotification(n.id)}>×</button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      {view === "policies" && <CustomerPolicies />}
    </DashboardShell>
  );
}
