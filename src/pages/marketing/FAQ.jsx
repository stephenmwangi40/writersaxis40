import { useEffect, useMemo, useState } from "react";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import { getDB } from "../../lib/db";
import {
  FaqHeroSvg,
  ChatBubbleSvg,
  ClockSvg,
  ShieldPaySvg,
} from "../../components/marketing/MarketingIllustrations";

const FALLBACK = [
  {
    q: "How fast is a writer assigned?",
    a: "Most briefs are matched to a vetted writer within a few hours on business days. You'll see the order move to \"Assigned\" on your dashboard the moment it happens.",
  },
  {
    q: "Can I request changes after delivery?",
    a: "Yes. Every plan includes revision rounds, and you can request a revision straight from the order page — your writer is notified immediately with your notes.",
  },
  {
    q: "Is my payment protected?",
    a: "Card payments are held securely and only released to the writer once you've approved the final draft, so there's no risk in paying up front.",
  },
  {
    q: "Can I upload my own reference files?",
    a: "Yes — when you submit a brief you can optionally attach reference documents, and your writer can upload finished drafts back to the same order for you to review.",
  },
  {
    q: "What subjects do you cover?",
    a: "We cover 10 service categories and 180+ subjects — from science software and nursing to law, theology, business, and academic writing. Browse Services and click any subject to start an order.",
  },
  {
    q: "How do I become a writer on the platform?",
    a: "Writer accounts are set up by our team after a short review of your portfolio. Once live, you get your own desk with earnings tracking, a customer list, and full order control.",
  },
];

const highlights = [
  { icon: <ClockSvg />, title: "Fast match", body: "Most briefs assigned within hours on business days." },
  { icon: <ShieldPaySvg />, title: "Protected pay", body: "Funds release only after you approve the draft." },
  { icon: <ChatBubbleSvg />, title: "In-order chat", body: "Message your writer without leaving the order." },
];

export default function FAQPage() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    document.title = "FAQ — Writers Axis";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "Answers about writer assignment, revisions, payment protection, subjects we cover, and how to join the Writers Axis writer desk."
      );
    }
    const on = () => setTick((n) => n + 1);
    window.addEventListener("inkwell-db-updated", on);
    const id = setInterval(on, 2500);
    return () => {
      window.removeEventListener("inkwell-db-updated", on);
      clearInterval(id);
    };
  }, []);

  const faqs = useMemo(() => {
    try {
      const list = getDB().faqs || [];
      if (list.length) {
        return [...list].sort(
          (a, b) =>
            (Number(a.order) || 0) - (Number(b.order) || 0) ||
            String(a.question || a.q || "").localeCompare(String(b.question || b.q || ""))
        );
      }
    } catch {
      /* use fallback */
    }
    return FALLBACK;
  }, [tick]);

  return (
    <MarketingLayout>
      <section className="border-b border-line bg-gradient-to-b from-slate-tint/50 to-white py-12 sm:py-16">
        <div className="container-app grid items-center gap-8 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue">FAQ</p>
            <h1 className="mx-auto mt-2 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:mx-0">
              Common questions before you start
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate sm:text-base lg:mx-0">
              Still unsure? Send a brief anyway — the first conversation with a writer is free.
            </p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <FaqHeroSvg className="h-40 w-full max-w-sm sm:h-48" />
          </div>
        </div>
      </section>

      <section className="border-b border-line py-8 sm:py-10">
        <div className="container-app">
          <div className="grid gap-4 sm:grid-cols-3">
            {highlights.map((h) => (
              <div key={h.title} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm">
                <div className="shrink-0">{h.icon}</div>
                <div>
                  <h3 className="font-semibold text-ink">{h.title}</h3>
                  <p className="mt-0.5 text-sm text-slate">{h.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container-app">
          <div className="mx-auto max-w-2xl space-y-3">
            {faqs.map((f, i) => {
              const q = f.question || f.q;
              const a = f.answer || f.a;
              return (
                <details
                  key={f.id || q}
                  className="group rounded-xl border border-line bg-white open:shadow-sm"
                  open={i === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="text-slate transition group-open:rotate-180">▾</span>
                  </summary>
                  <p className="border-t border-line px-5 py-4 text-[0.95rem] leading-relaxed text-ink-soft whitespace-pre-wrap">
                    {a}
                  </p>
                </details>
              );
            })}
          </div>

          <div className="mx-auto mt-12 max-w-xl rounded-2xl border border-line bg-slate-tint/40 p-6 text-center sm:p-8">
            <div className="mb-3 flex justify-center">
              <ChatBubbleSvg className="h-14 w-14" />
            </div>
            <h2 className="font-display text-xl font-semibold text-ink">Ready to start?</h2>
            <p className="mt-2 text-sm text-slate">
              Place a brief in minutes. We’ll match you with a specialist and track every step.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button to="/order">Order now</Button>
              <Button to="/contact" variant="outline">
                Contact us
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
