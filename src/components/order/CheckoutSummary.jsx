import { VisaIcon, MastercardIcon, AmexIcon, BinanceIcon } from "../dashboard/shared/PaymentIcons";
import { DEFAULT_ACADEMIC_LEVELS } from "../../lib/db";

function levelLabel(id, levels) {
  if (!id) return "—";
  const list = levels?.length ? levels : DEFAULT_ACADEMIC_LEVELS;
  const found = list.find((l) => l.id === id || l.label === id);
  return found?.label || id;
}

function Row({ label, value, muted }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <dt className="shrink-0 text-sm text-slate">{label}</dt>
      <dd
        className={`min-w-0 text-right text-sm font-medium break-words ${
          muted ? "text-slate" : "text-ink"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

export default function CheckoutSummary({
  draft,
  academicLevels,
  sticky = true,
  compact = false,
}) {
  const hasContent = !!(draft?.type || draft?.title || draft?.words || draft?.pages);
  const type = draft?.type || "—";
  const level = levelLabel(draft?.academicLevel, academicLevels);
  const pages = draft?.pages ?? "—";
  const words = draft?.words;
  const deadline = draft?.deadlineDate
    ? `${draft.deadlineDate}${draft.deadlineTime ? ` · ${draft.deadlineTime}` : ""}`
    : draft?.deadline || "—";
  const tz = draft?.timezone || "—";
  const price = Number(draft?.price || 0);

  return (
    <aside
      className={`overflow-hidden rounded-2xl border border-line bg-white shadow-sm ${
        sticky ? "lg:sticky lg:top-24" : ""
      }`}
    >
      <div className="border-b border-line bg-slate-tint/40 px-4 py-3 sm:px-5">
        <h3 className="text-sm font-semibold tracking-wide text-ink sm:text-base">Order summary</h3>
        <p className="mt-0.5 text-xs text-slate">Review totals before you continue</p>
      </div>

      <div className="px-4 py-3 sm:px-5 sm:py-4">
        {!hasContent ? (
          <p className="py-4 text-center text-sm text-slate">
            Your summary will appear here as you fill in the order.
          </p>
        ) : (
          <dl className="divide-y divide-line">
            <Row label="Type of work" value={type} />
            <Row label="Academic level" value={level} />
            <Row
              label="Length"
              value={
                <>
                  {pages} page{pages === 1 ? "" : "s"}
                  {words ? (
                    <span className="font-normal text-slate"> · {words} words</span>
                  ) : null}
                </>
              }
            />
            <Row label="Deadline" value={deadline} />
            {!compact && <Row label="Timezone" value={tz} muted />}
            <div className="space-y-1.5 py-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate">Title page</span>
                <span className="font-semibold text-green-700">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate">Bibliography</span>
                <span className="font-semibold text-green-700">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate">Outline</span>
                <span className="font-semibold text-green-700">Free</span>
              </div>
            </div>
          </dl>
        )}

        <div className="mt-1 flex items-center justify-between rounded-xl bg-slate-tint/60 px-3.5 py-3">
          <span className="text-sm font-semibold text-ink">Total</span>
          <span className="font-display text-xl font-semibold tabular-nums text-ink sm:text-2xl">
            USD {price.toFixed(2)}
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate">
          Secure checkout via <strong className="text-ink">Whop</strong>. Your payment details stay
          protected.
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <VisaIcon className="h-6 w-9" />
          <MastercardIcon className="h-6 w-9" />
          <AmexIcon className="h-6 w-9" />
          <BinanceIcon className="h-6 w-9" />
        </div>
      </div>
    </aside>
  );
}

export function TrustBadges() {
  const items = [
    {
      title: "No plagiarism and AI",
      body: "100% original work by a qualified subject-matter writer. No AI is used.",
      icon: "✍️",
    },
    {
      title: "Money-back",
      body: "14-day money-back guarantee. No questions asked.",
      icon: "🛡️",
    },
    {
      title: "Confidentiality",
      body: "Your data stays private. Communication with writers is anonymous.",
      icon: "🔒",
    },
  ];
  return (
    <div className="space-y-2.5 sm:space-y-3">
      {items.map((it) => (
        <div
          key={it.title}
          className="rounded-xl border border-line bg-white p-3.5 sm:p-4"
        >
          <div className="flex gap-3">
            <span className="text-lg sm:text-xl" aria-hidden>
              {it.icon}
            </span>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-ink">{it.title}</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-slate sm:text-sm">{it.body}</p>
            </div>
          </div>
        </div>
      ))}
      <div className="rounded-xl border border-blue/20 bg-blue-tint/30 p-3.5 sm:p-4">
        <h4 className="text-sm font-semibold text-ink">Need help?</h4>
        <p className="mt-0.5 text-xs leading-relaxed text-slate sm:text-sm">
          We are online <strong className="text-ink">24/7</strong>. Average reply time about{" "}
          <strong className="text-ink">10 seconds</strong>.
        </p>
      </div>
    </div>
  );
}
