import { useState, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import MarketingLayout from "../components/layout/MarketingLayout";
import ClientOrderWizard from "../components/order/ClientOrderWizard";
import { useApp } from "../context/AppContext";
import {
  notifyAdmin,
  sendWelcomeCredentialsEmail,
  sendCustomerOrderPlacedEmail,
} from "../lib/notify";
import { getRateForLevel, priceFromWords } from "../lib/db";
import Button from "../components/ui/Button";

export default function OrderNow() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isCustomerLoggedIn, pricing, updateDB, currentCustomer } = useApp();
  const [done, setDone] = useState(null);

  const initialType = useMemo(() => {
    const t = searchParams.get("type");
    return t && t.trim() ? t.trim() : undefined;
  }, [searchParams]);

  // Logged-in clients use dashboard flow
  if (isCustomerLoggedIn && !done) {
    return (
      <MarketingLayout>
        <div className="container-app py-10 sm:py-14">
          <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white p-6 text-center shadow-sm">
            <h1 className="font-display text-xl font-semibold text-ink">You&apos;re already signed in</h1>
            <p className="mt-2 text-sm text-slate">
              Continue your order from the client dashboard — no need to re-enter email.
            </p>
            <Button
              to={
                initialType
                  ? `/dashboard?new=1&type=${encodeURIComponent(initialType)}`
                  : "/dashboard?new=1"
              }
              className="mt-5"
            >
              Go to dashboard &amp; order
            </Button>
          </div>
        </div>
      </MarketingLayout>
    );
  }

  const handleComplete = async (data) => {
    const id = "ORD-" + (100000000 + Math.floor(Math.random() * 899999999));
    const rate = getRateForLevel(pricing, data.academicLevel);
    const price = data.price ?? priceFromWords(data.words, rate);
    const order = {
      id,
      customerId:
        data.accountMeta?.uid ||
        currentCustomer?.id ||
        (data.guestEmail || "").toLowerCase().trim() ||
        "guest",
      title: data.title,
      type: data.type,
      pages: data.pages,
      words: data.words,
      academicLevel: data.academicLevel || "undergraduate",
      deadline: data.deadline || "",
      timezone: data.timezone || "",
      price,
      status: "assigned",
      priority: !!data.priority,
      createdAt: new Date().toISOString().slice(0, 10),
      notes: data.notes || "",
      guestEmail: (data.guestEmail || "").toLowerCase().trim(),
      guestPhone: data.guestPhone || "",
      payMethod: data.payMethod || "card",
    };

    const fileDocs = (data.files || []).map((f, i) => ({
      id: "doc" + Date.now() + i,
      orderId: id,
      name: f.name,
      size: f.size,
      uploadedBy: "customer",
      uploadedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      dataUrl: f.dataUrl || null,
    }));

    updateDB?.((prev) => ({
      ...prev,
      orders: [...(prev.orders || []), order],
      payments: [
        ...(prev.payments || []),
        {
          id: "PAY-" + Date.now(),
          customerId: order.customerId,
          orderId: id,
          amount: price,
          method:
            data.payMethod === "crypto" ? "Binance / Whop" : "Card / Whop",
          date: order.createdAt,
          status: "pending",
        },
      ],
      documents: [...(prev.documents || []), ...fileDocs],
    }));

    // 1) Welcome email with email + password (new accounts only)
    if (data.accountMeta?.created && data.accountMeta?.password && data.guestEmail) {
      try {
        await sendWelcomeCredentialsEmail({
          email: data.guestEmail,
          password: data.accountMeta.password,
          siteName: "Writers Axis",
        });
      } catch (e) {
        console.warn("welcome email failed", e);
      }
    }

    // 2) Order summary email with Pay Now CTA
    if (data.guestEmail) {
      try {
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        await sendCustomerOrderPlacedEmail({
          order,
          customerEmail: data.guestEmail,
          siteName: "Writers Axis",
          managerName: "Client Success",
          payCardUrl: origin ? `${origin}/dashboard` : undefined,
          payOtherUrl: origin ? `${origin}/dashboard` : undefined,
        });
      } catch (e) {
        console.warn("order email failed", e);
      }
    }

    // 3) Admin: new client alert (when account was just created)
    if (data.accountMeta?.created) {
      try {
        await notifyAdmin({
          type: "client",
          subject: `New client: ${data.guestEmail || "unknown"}`,
          message: `A new client signed up via guest order.\nEmail: ${data.guestEmail || "—"}\nPhone: ${data.guestPhone || "not provided"}\nOrder: ${id} — ${order.title} ($${Number(price).toFixed(2)}).`,
          meta: {
            orderId: id,
            email: data.guestEmail,
            phone: data.guestPhone || "",
            customerId: order.customerId,
          },
        });
      } catch (e) {
        console.warn("admin new-client notify failed", e);
      }
    }

    // 4) Admin: new order on the desk (always)
    try {
      await notifyAdmin({
        type: "order",
        subject: `New order ${id}: ${order.title}`,
        message: `New order from ${data.guestEmail || "guest"}.\nPhone: ${data.guestPhone || "not provided"}\n${order.words} words · ${order.type || "writing"} · deadline ${order.deadline || "TBD"} · USD ${Number(price).toFixed(2)}\nStatus: assigned — open Orders in the writer desk.`,
        meta: {
          orderId: id,
          email: data.guestEmail,
          phone: data.guestPhone || "",
          customerId: order.customerId,
          title: order.title,
          price,
        },
      });
    } catch (e) {
      console.warn("admin order notify failed", e);
    }

    setDone({ order, accountMeta: data.accountMeta });
    return { id, order };
  };

  if (done) {
    return (
      <MarketingLayout>
        <div className="container-app py-10 sm:py-14">
          <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <div className="text-center text-3xl" aria-hidden>
              ✅
            </div>
            <h1 className="mt-3 text-center font-display text-2xl font-semibold text-ink">
              Order received
            </h1>
            <p className="mt-2 text-center text-sm text-slate">
              Order <strong className="text-ink">#{done.order.id}</strong> is on our desk.
              Estimated total{" "}
              <strong className="text-ink">USD {Number(done.order.price).toFixed(2)}</strong>.
            </p>
            {done.accountMeta?.created && (
              <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-center text-sm text-green-800">
                Login details were sent to <strong>{done.order.guestEmail}</strong>. Check your inbox
                (and spam folder).
              </p>
            )}
            {done.accountMeta?.signupError && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-center text-sm text-amber-900">
                {done.accountMeta.signupError} You can still log in if you already have an account.
              </p>
            )}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button to="/login">Log in to dashboard</Button>
              <Button to="/" variant="outline">
                Back home
              </Button>
            </div>
          </div>
        </div>
      </MarketingLayout>
    );
  }

  return (
    <MarketingLayout>
      <div className="container-app py-5 sm:py-8 md:py-10 lg:py-12">
        <div className="mb-4 max-w-2xl sm:mb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue">Order now</p>
          <h1 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl md:text-3xl">
            Place your writing order
          </h1>
          <p className="mt-1.5 text-sm text-slate sm:mt-2 sm:text-base">
            Three steps — details, review, pay. Title page, bibliography, and outline included free.
          </p>
        </div>
        <ClientOrderWizard
          mode="guest"
          onComplete={handleComplete}
          onCancel={() => navigate("/")}
          initialType={initialType}
        />
      </div>
    </MarketingLayout>
  );
}
