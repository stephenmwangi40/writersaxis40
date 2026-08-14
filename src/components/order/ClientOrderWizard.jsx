import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import OrderForm from "../dashboard/shared/OrderForm";
import CheckoutSummary, { TrustBadges } from "./CheckoutSummary";
import {
  normalizePricing,
  DEFAULT_ACADEMIC_LEVELS,
  getRateForLevel,
  priceFromWords,
} from "../../lib/db";
import { useApp } from "../../context/AppContext";
import { VisaIcon, MastercardIcon, AmexIcon, BinanceIcon } from "../dashboard/shared/PaymentIcons";
import {
  createWhopCheckoutSession,
  openWhopCheckout,
  isWhopConfigured,
  getWhopConfig,
} from "../../lib/whop";

const COUNTRY_CODES = [
  { code: "+1", label: "US/CA +1" },
  { code: "+44", label: "UK +44" },
  { code: "+254", label: "KE +254" },
  { code: "+234", label: "NG +234" },
  { code: "+27", label: "ZA +27" },
  { code: "+91", label: "IN +91" },
  { code: "+61", label: "AU +61" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+971", label: "AE +971" },
  { code: "+86", label: "CN +86" },
  { code: "+81", label: "JP +81" },
  { code: "+55", label: "BR +55" },
  { code: "+52", label: "MX +52" },
  { code: "+63", label: "PH +63" },
  { code: "+92", label: "PK +92" },
  { code: "+880", label: "BD +880" },
  { code: "+233", label: "GH +233" },
  { code: "+256", label: "UG +256" },
  { code: "+255", label: "TZ +255" },
];

function genPassword(len = 8) {
  const chars = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function Stepper({ step }) {
  const steps = [
    { n: 1, label: "Details" },
    { n: 2, label: "Review" },
    { n: 3, label: "Pay" },
  ];
  const progress = ((step - 1) / (steps.length - 1)) * 100;
  return (
    <div className="mb-4 sm:mb-6">
      {/* Progress track — clear on all screens */}
      <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-tint">
        <div
          className="h-full rounded-full bg-blue transition-all duration-300"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={3}
        />
      </div>
      <ol className="grid grid-cols-3 gap-1 sm:gap-2">
        {steps.map((s) => {
          const active = step === s.n;
          const done = step > s.n;
          return (
            <li
              key={s.n}
              className={`flex flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center sm:flex-row sm:justify-center sm:gap-2 sm:px-2 ${
                active ? "bg-blue-tint/50" : ""
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold sm:h-8 sm:w-8 ${
                  active
                    ? "bg-blue text-white"
                    : done
                      ? "bg-green-600 text-white"
                      : "bg-slate-tint text-slate"
                }`}
              >
                {done ? "✓" : s.n}
              </span>
              <span
                className={`text-[0.7rem] font-semibold sm:text-sm ${
                  active ? "text-ink" : "text-slate"
                }`}
              >
                {s.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function levelLabel(id, levels) {
  const list = levels?.length ? levels : DEFAULT_ACADEMIC_LEVELS;
  const found = list.find((l) => l.id === id);
  return found?.label || id || "—";
}

/**
 * 3-step client checkout (guest or logged-in customer).
 * Does not replace admin/writer OrderForm usage.
 */
export default function ClientOrderWizard({
  mode = "guest", // "guest" | "customer"
  onComplete,
  onCancel,
  initialType,
}) {
  const { pricing, signupCustomer } = useApp();
  const normalized = normalizePricing(pricing);
  const academicLevels = normalized.academicLevels?.length
    ? normalized.academicLevels
    : DEFAULT_ACADEMIC_LEVELS;

  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState(null);
  const prefill = initialType ? { type: initialType } : undefined;
  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+1");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [payMethod, setPayMethod] = useState("card");
  const [liveDraft, setLiveDraft] = useState(null);

  const isGuest = mode === "guest";

  const withPrice = (data) => {
    const rate = getRateForLevel(normalized, data.academicLevel);
    const price =
      data.price != null
        ? Number(data.price)
        : priceFromWords(data.words, rate);
    return { ...data, price };
  };

  const handleFormSubmit = async (data) => {
    setError("");
    if (isGuest) {
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Please enter a valid email address.");
        return;
      }
      if (!agree) {
        setError("You must agree to the Terms and Conditions and Privacy Policy.");
        return;
      }
    }
    const next = withPrice(data);
    if (isGuest) {
      next.guestEmail = email.trim().toLowerCase();
      next.guestPhone = phoneNumber.trim()
        ? `${phoneCode} ${phoneNumber.trim()}`
        : "";
    }
    setDraft(next);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteDraft = () => {
    setDraft(null);
    setStep(1);
    setError("");
  };

  const goPay = () => {
    if (!draft) return;
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const placeOrder = async () => {
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      let accountMeta = null;
      if (isGuest) {
        const pwd = genPassword(8);
        setGeneratedPassword(pwd);
        const name =
          draft.guestEmail?.split("@")[0]?.replace(/[._]/g, " ") || "Customer";
        const res = await signupCustomer({
          name: name.charAt(0).toUpperCase() + name.slice(1),
          email: draft.guestEmail,
          password: pwd,
          phone: draft.guestPhone || "",
        });
        accountMeta = {
          email: draft.guestEmail,
          password: res.ok ? pwd : null,
          created: !!res.ok,
          uid: res.uid || null,
          signupError: res.ok ? null : res.error,
        };
      }

      // Create local order first so we have an ID for Whop metadata
      const orderResult = await onComplete?.({
        ...draft,
        payMethod,
        accountMeta,
        paymentProvider: "whop",
        paymentStatus: "pending",
      });

      const orderId =
        orderResult?.id ||
        orderResult?.order?.id ||
        draft.id ||
        null;
      const amount = Number(draft.price || 0);
      const email = draft.guestEmail || undefined;

      const session = await createWhopCheckoutSession({
        orderId,
        amount,
        currency: "usd",
        email,
        title: draft.title,
        payMethod,
      });

      if (session.ok && session.purchaseUrl) {
        openWhopCheckout(session.purchaseUrl, { sameWindow: false });
      } else if (!session.ok) {
        // Order still saved; show config hint without blocking success path
        if (!isWhopConfigured()) {
          setError(
            "Order saved. Whop checkout is not configured yet — add VITE_WHOP_CHECKOUT_URL or deploy createWhopCheckout."
          );
        } else {
          setError(session.error || "Could not open Whop checkout. Order was still saved.");
        }
      }
    } catch (e) {
      setError(e.message || "Could not place order. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const summaryDraft = useMemo(() => draft || liveDraft || {}, [draft, liveDraft]);

  const displayTotal = Number(summaryDraft?.price || 0);

  return (
    <div className="checkout-layout w-full pb-24 lg:pb-0">
      <Stepper step={step} />

      {/*
        Breakpoints:
        - < lg: single column — form/content first, summary below
        - lg+: two columns — main + sticky summary sidebar
      */}
      <div className="checkout-grid grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] lg:items-start xl:gap-6">
        <div className="checkout-main min-w-0 space-y-4">
          {step === 1 && (
            <>
              <OrderForm
                uploadRole="customer"
                initial={draft || prefill}
                onCancel={onCancel}
                onSubmit={handleFormSubmit}
                submitLabel="Next — review order"
                onDraftChange={setLiveDraft}
              />
              {/* Guest contact + terms — below order form */}
              {isGuest && (
                <div className="rounded-2xl border border-line bg-white p-4 sm:p-5 space-y-4">
                  <h3 className="font-semibold text-ink">Contact details</h3>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Email <span className="text-danger">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                    <p className="mt-1 text-xs text-slate">
                      We&apos;ll send your login details and order updates here.
                    </p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Phone <span className="font-normal text-slate">(optional)</span>
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <select
                        value={phoneCode}
                        onChange={(e) => setPhoneCode(e.target.value)}
                        className="rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue sm:w-36"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d\s-]/g, ""))}
                        className="w-full flex-1 rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
                        placeholder="Phone number"
                        autoComplete="tel-national"
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate">
                      Country code is editable — pick yours from the list.
                    </p>
                  </div>

                  <Link
                    to="/login"
                    className="inline-flex text-sm font-semibold text-blue hover:underline"
                  >
                    Have an Account? Login
                  </Link>

                  <label className="flex items-start gap-2.5 text-sm text-ink">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                      className="mt-1 rounded"
                      required
                    />
                    <span>
                      I agree to the{" "}
                      <Link to="/terms" className="font-semibold text-blue hover:underline" target="_blank">
                        Terms and Conditions
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy" className="font-semibold text-blue hover:underline" target="_blank">
                        Privacy Policy
                      </Link>{" "}
                      <span className="text-danger">(Required)</span>
                    </span>
                  </label>

                  {error && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
                  )}

                  <p className="text-xs leading-relaxed text-slate">
                    Complete the order form above, then your email and terms here. Tap{" "}
                    <strong className="text-ink">Next — review order</strong> when ready.
                  </p>
                </div>
              )}
              {!isGuest && error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
              )}
            </>
          )}

          {step === 2 && draft && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-ink">Review your order</h2>
                    <p className="mt-1 text-sm text-slate">
                      Check every detail. You can edit or discard before payment.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setStep(1)}>
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="!border-danger/40 !text-danger"
                      onClick={handleDeleteDraft}
                    >
                      Delete
                    </Button>
                  </div>
                </div>

                <dl className="mt-5 grid gap-3 sm:grid-cols-2 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-slate">Title</dt>
                    <dd className="mt-0.5 font-medium text-ink">{draft.title}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate">Type of work</dt>
                    <dd className="mt-0.5 font-medium text-ink">{draft.type}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate">Academic level</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {levelLabel(draft.academicLevel, academicLevels)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate">Length</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {draft.pages} pages · {draft.words} words
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate">Deadline</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {draft.deadlineDate} {draft.deadlineTime || ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate">Timezone</dt>
                    <dd className="mt-0.5 font-medium text-ink">{draft.timezone || "—"}</dd>
                  </div>
                  {draft.notes && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-slate">Brief / notes</dt>
                      <dd className="mt-0.5 whitespace-pre-wrap text-ink">{draft.notes}</dd>
                    </div>
                  )}
                  {isGuest && (
                    <>
                      <div>
                        <dt className="text-xs font-medium text-slate">Email</dt>
                        <dd className="mt-0.5 font-medium text-ink">{draft.guestEmail}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-slate">Phone</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          {draft.guestPhone || "—"}
                        </dd>
                      </div>
                    </>
                  )}
                  <div>
                    <dt className="text-xs font-medium text-slate">Estimated total</dt>
                    <dd className="mt-0.5 font-display text-lg font-semibold text-ink">
                      USD {Number(draft.price || 0).toFixed(2)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  ← Back to details
                </Button>
                <Button type="button" onClick={goPay}>
                  Continue to checkout
                </Button>
              </div>
            </div>
          )}

          {step === 3 && draft && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-4 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-ink">Checkout / Pay now</h2>
                <p className="mt-1 text-sm text-slate">
                  Secure payment via <strong className="text-ink">Whop</strong> · Visa, Mastercard,
                  American Express &amp; Binance
                </p>
                {!isWhopConfigured() && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    Demo mode: set <code className="text-[0.7rem]">VITE_WHOP_CHECKOUT_URL</code> to
                    open live Whop checkout. Your order is still recorded either way.
                  </p>
                )}

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPayMethod("card")}
                    className={`rounded-xl border p-4 text-left transition ${
                      payMethod === "card"
                        ? "border-blue bg-blue-tint/30 ring-1 ring-blue"
                        : "border-line hover:border-blue/40"
                    }`}
                  >
                    <div className="text-sm font-semibold text-ink">Pay with card</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <VisaIcon className="h-6 w-9" />
                      <MastercardIcon className="h-6 w-9" />
                      <AmexIcon className="h-6 w-9" />
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod("crypto")}
                    className={`rounded-xl border p-4 text-left transition ${
                      payMethod === "crypto"
                        ? "border-blue bg-blue-tint/30 ring-1 ring-blue"
                        : "border-line hover:border-blue/40"
                    }`}
                  >
                    <div className="text-sm font-semibold text-ink">Pay another way</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <BinanceIcon className="h-6 w-9" />
                    </div>
                    <p className="mt-1 text-xs text-slate">Crypto via Binance / Whop</p>
                  </button>
                </div>

                <div className="mt-5 rounded-xl bg-slate-tint/60 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-slate">Amount due</span>
                  <span className="font-display text-2xl font-semibold text-ink">
                    USD {Number(draft.price || 0).toFixed(2)}
                  </span>
                </div>

                {error && (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
                )}
                {generatedPassword && (
                  <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
                    Account ready — check your email for login details.
                  </p>
                )}

                <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-between">
                  <Button type="button" variant="outline" onClick={() => setStep(2)} disabled={busy}>
                    ← Back to review
                  </Button>
                  <Button type="button" onClick={placeOrder} disabled={busy}>
                    {busy ? "Processing…" : "Pay now"}
                  </Button>
                </div>
              </div>

              <div className="lg:hidden">
                <TrustBadges />
              </div>
            </div>
          )}
        </div>

        {/* Summary: under form on phone/tablet; sticky sidebar from lg up */}
        <aside className="checkout-aside min-w-0">
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pb-4">
            <CheckoutSummary
              draft={summaryDraft}
              academicLevels={academicLevels}
              sticky={false}
              compact={step === 1}
            />
            {step === 3 && (
              <div className="mt-4 hidden lg:block">
                <TrustBadges />
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile sticky total bar — keeps total visible while scrolling the form */}
      <div className="checkout-mobile-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 shadow-[0_-4px_24px_rgba(15,23,42,0.08)] backdrop-blur-md safe-bottom lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">
              Estimated total
            </div>
            <div className="font-display text-lg font-semibold tabular-nums text-ink">
              USD {displayTotal.toFixed(2)}
            </div>
          </div>
          <div className="shrink-0 text-right text-[0.7rem] leading-snug text-slate">
            {step === 1 && "Step 1 of 3"}
            {step === 2 && "Step 2 of 3"}
            {step === 3 && "Step 3 of 3"}
          </div>
        </div>
      </div>
    </div>
  );
}
