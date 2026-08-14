import { useEffect } from "react";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import PriceCalculator from "../../components/marketing/PriceCalculator";
import {
  PricingHeroSvg,
  ShieldPaySvg,
  TagPriceSvg,
  CalcSvg,
} from "../../components/marketing/MarketingIllustrations";

const plans = [
  {
    name: "Starter",
    price: "$0.09",
    unit: "/word",
    blurb: "For short, single-deliverable briefs.",
    features: ["Up to 1,500 words", "Standard 5-day turnaround", "1 revision round", "Email support"],
    cta: "Start a project",
    to: "/order",
    variant: "outline",
    popular: false,
  },
  {
    name: "Professional",
    price: "$0.14",
    unit: "/word",
    blurb: "For ongoing business and research work.",
    features: [
      "Unlimited length",
      "3-day priority turnaround",
      "3 revision rounds",
      "Dedicated writer",
      "Direct messaging",
    ],
    cta: "Start a project",
    to: "/order",
    variant: "primary",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    unit: "",
    blurb: "For teams with recurring content needs.",
    features: [
      "Dedicated writer pool",
      "Same-day rush available",
      "Unlimited revisions",
      "Priority account manager",
      "Volume pricing",
    ],
    cta: "Talk to sales",
    href: "mailto:writersaxis1@gmail.com",
    variant: "outline",
    popular: false,
  },
];

const notes = [
  { icon: <TagPriceSvg className="h-10 w-10" />, text: "Final price is confirmed at the brief stage based on length, level, and deadline." },
  { icon: <CalcSvg className="h-10 w-10" />, text: "Title page, bibliography, and outline are included at no extra charge." },
  { icon: <ShieldPaySvg className="h-10 w-10" />, text: "Payment is held securely and released only after you approve the draft." },
];

export default function PricingPage() {
  useEffect(() => {
    document.title = "Pricing — Writers Axis";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "Simple per-project pricing for professional writing. Starter, Professional, and Enterprise plans — no subscriptions. Estimate your project cost in seconds."
      );
    }
  }, []);

  return (
    <MarketingLayout>
      <section className="border-b border-line bg-gradient-to-b from-slate-tint/50 to-white py-12 sm:py-16 lg:py-20">
        <div className="container-app grid items-center gap-8 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue">Pricing</p>
            <h1 className="mt-2 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:mx-0 mx-auto">
              Simple per-project pricing
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate sm:text-base lg:mx-0">
              Priced by scope at the brief stage — no subscriptions, no surprise add-ons. Choose a
              plan or run a quick estimate below.
            </p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <PricingHeroSvg className="h-40 w-full max-w-sm sm:h-48" />
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container-app">
          <div className="grid gap-5 lg:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`relative flex flex-col rounded-2xl border bg-white p-6 sm:p-8 ${
                  p.popular ? "border-2 border-blue shadow-md" : "border-line"
                }`}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue px-3 py-0.5 text-xs font-semibold text-white">
                    Most popular
                  </span>
                )}
                <h2 className="font-display text-xl font-semibold text-ink">{p.name}</h2>
                <p className="mt-1 text-sm text-slate">{p.blurb}</p>
                <div className="mt-5 font-display text-3xl font-semibold text-ink">
                  {p.price}{" "}
                  {p.unit && <span className="text-base font-normal text-slate">{p.unit}</span>}
                </div>
                <ul className="mt-5 flex-1 space-y-2 text-sm text-ink-soft">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className="mt-0.5 text-blue">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                {p.to ? (
                  <Button to={p.to} variant={p.variant === "outline" ? "outline" : undefined} className="mt-6 w-full">
                    {p.cta}
                  </Button>
                ) : (
                  <Button href={p.href} variant="outline" className="mt-6 w-full">
                    {p.cta}
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
            {notes.map((n) => (
              <div key={n.text} className="flex flex-col items-center rounded-2xl border border-line bg-white p-4 text-center shadow-sm">
                {n.icon}
                <p className="mt-2 text-sm text-slate">{n.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-slate-tint/40 py-12 sm:py-16">
        <div className="container-app">
          <div className="mx-auto max-w-xl text-center">
            <div className="mb-3 flex justify-center">
              <CalcSvg className="h-14 w-14" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink">Estimate your project</h2>
            <p className="mt-2 text-sm text-slate">
              Adjust words, level, and deadline for a ballpark figure — then place a brief to lock
              the price.
            </p>
          </div>
          <div className="mx-auto mt-8 max-w-lg">
            <PriceCalculator />
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
