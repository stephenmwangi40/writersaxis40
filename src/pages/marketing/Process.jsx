import { useEffect } from "react";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import {
  HeroProcessSvg,
  StepBriefSvg,
  StepMatchSvg,
  StepDraftSvg,
  StepDeliverSvg,
} from "../../components/marketing/MarketingIllustrations";

const steps = [
  {
    n: 1,
    title: "Share your brief",
    desc: "Tell us the topic, length, deadline, and any files. Takes a few minutes — no account required to start.",
    detail: "Title, service type, pages or words, academic level, and deadline. Optional reference uploads.",
    icon: <StepBriefSvg />,
  },
  {
    n: 2,
    title: "Matched to a writer",
    desc: "We assign a vetted specialist for your subject. You’ll see the order move to Assigned on your dashboard.",
    detail: "Most briefs are matched within a few hours on business days. You can message from day one.",
    icon: <StepMatchSvg />,
  },
  {
    n: 3,
    title: "Draft & revise",
    desc: "Your writer drafts; you review and request changes until it’s right. Everything stays in one order thread.",
    detail: "Revision rounds are included. Notes and files stay attached so nothing gets lost.",
    icon: <StepDraftSvg />,
  },
  {
    n: 4,
    title: "Approve & download",
    desc: "Approve the final draft. Payment is released only after you confirm. Files stay in your dashboard.",
    detail: "Secure checkout holds funds until approval. Download anytime from the order page.",
    icon: <StepDeliverSvg />,
  },
];

const extras = [
  { title: "One shared order", body: "Client and writer see the same stages, messages, and files." },
  { title: "Protected payment", body: "Card or crypto via secure checkout. Released only after you approve." },
  { title: "Direct messaging", body: "Ask questions inside the order — no separate inboxes." },
];

export default function ProcessPage() {
  useEffect(() => {
    document.title = "How It Works — Writers Axis";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "See how Writers Axis works: share a brief, get matched to a vetted writer, revise, and download — with protected payment and a shared order tracker."
      );
    }
  }, []);

  return (
    <MarketingLayout>
      <section className="border-b border-line bg-gradient-to-b from-slate-tint/60 to-white py-12 sm:py-16 lg:py-20">
        <div className="container-app grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue">How it works</p>
            <h1 className="mt-2 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              From brief to delivery in four clear stages
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate sm:text-base">
              One ribbon tracks every order on your dashboard and your writer’s. No status calls, no
              guessing where the work sits.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to="/order">Start a free brief</Button>
              <Button to="/services" variant="outline">
                Browse services
              </Button>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <HeroProcessSvg className="h-44 w-full max-w-md sm:h-52" />
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container-app">
          <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div
              className="pointer-events-none absolute left-[10%] right-[10%] top-10 hidden h-0.5 bg-gradient-to-r from-blue/15 via-gold/50 to-blue/15 lg:block"
              aria-hidden
            />
            {steps.map((p) => (
              <article
                key={p.n}
                className="relative flex flex-col rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div className="shrink-0">{p.icon}</div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue text-sm font-bold text-white ring-4 ring-white">
                    {p.n}
                  </span>
                </div>
                <h2 className="font-display text-lg font-semibold text-ink">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate">{p.desc}</p>
                <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-ink-soft">
                  {p.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-slate-tint/40 py-12 sm:py-16">
        <div className="container-app">
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            Built into every order
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {extras.map((e) => (
              <div key={e.title} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                <h3 className="font-semibold text-ink">{e.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate">{e.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10">
            <Button to="/order">Order Now — free brief</Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
