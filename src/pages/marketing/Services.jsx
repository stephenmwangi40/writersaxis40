import { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import { SERVICE_CATEGORIES } from "../../lib/services";
import ServiceIllustration from "../../components/marketing/ServiceIcons";

const HOW = [
  {
    n: "01",
    title: "Pick a category",
    body: "Choose the craft that matches your brief — science, business, health, law, or pure academic writing.",
  },
  {
    n: "02",
    title: "Share the brief",
    body: "Pages, deadline, academic level, and any files. We match you with a specialist for that subject.",
  },
  {
    n: "03",
    title: "Review & revise",
    body: "Track progress in your dashboard, message your writer, and request revisions until it is right.",
  },
];

const PROMISES = [
  { title: "Subject specialists", body: "Writers are screened by craft — not generalists handed every topic." },
  { title: "Original work only", body: "100% original writing tailored to your instructions. No AI content." },
  { title: "Protected payment", body: "Secure checkout via Whop. 14-day money-back when terms apply." },
  { title: "24/7 support", body: "Order tracking, chat, and support whenever you need a hand." },
];

export default function ServicesPage() {
  const [active, setActive] = useState(SERVICE_CATEGORIES[0]?.id || "");
  const current = useMemo(
    () => SERVICE_CATEGORIES.find((s) => s.id === active) || SERVICE_CATEGORIES[0],
    [active]
  );

  useEffect(() => {
    document.title = "Writing Services & Subjects — Writers Axis";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "Browse 10 writing service categories and 180+ subjects. Click any subject to start an order with a vetted specialist at Writers Axis"
      );
    }
  }, []);

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-blue-tint/40 via-white to-slate-tint/50">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />
        <div className="container-app relative py-12 sm:py-16 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-blue">What we write</p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            Ten service categories.{" "}
            <span className="text-blue">Specialists for every subject.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            From science software and nursing to law, theology, and professional writing — browse
            every category we cover, explore subjects inside each, and start an order when you are
            ready.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button to="/order">Start an order</Button>
            <Button to="/writers" variant="outline">
              Meet our writers
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[
              { v: "10", l: "Categories" },
              { v: "180+", l: "Subjects" },
              { v: "24/7", l: "Support" },
              { v: "14-day", l: "Guarantee" },
            ].map((s) => (
              <div
                key={s.l}
                className="rounded-2xl border border-line/80 bg-white/80 px-3 py-3 text-center shadow-sm backdrop-blur-sm sm:px-4 sm:py-4"
              >
                <div className="font-display text-xl font-semibold text-ink sm:text-2xl">{s.v}</div>
                <div className="mt-0.5 text-[0.65rem] font-medium uppercase tracking-wide text-slate sm:text-xs">
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full category grid */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container-app">
          <div className="mb-8 max-w-2xl sm:mb-10">
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
              All services at a glance
            </h2>
            <p className="mt-2 text-sm text-slate sm:text-base">
              Every category below is active on the desk. Tap a card to explore subjects, or order
              directly.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-5">
            {SERVICE_CATEGORIES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setActive(s.id);
                  document.getElementById("service-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                  active === s.id
                    ? "border-blue shadow-md ring-1 ring-blue/30"
                    : "border-line bg-white hover:border-blue/40 hover:shadow-sm"
                }`}
              >
                <ServiceIllustration id={s.id} className="h-[100px] sm:h-[110px]" />
                <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                  <span className="text-[0.65rem] font-bold tracking-wider text-blue">{s.num}</span>
                  <h3 className="mt-0.5 font-display text-sm font-semibold leading-snug text-ink sm:text-[0.95rem]">
                    {s.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate">{s.desc}</p>
                  <span className="mt-auto pt-2 text-xs font-semibold text-blue group-hover:underline">
                    View subjects →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Detail panel */}
      <section id="service-detail" className="border-y border-line bg-slate-tint/40 py-12 sm:py-16">
        <div className="container-app">
          {current && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10 lg:items-start">
              <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
                <ServiceIllustration id={current.id} className="h-[160px] sm:h-[200px] lg:h-[220px]" />
                <div className="p-5 sm:p-6">
                  <span className="text-xs font-bold tracking-wider text-blue">{current.num}</span>
                  <h2 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
                    {current.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate sm:text-base">{current.desc}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button to="/order">Order this service</Button>
                    <Button to="/writers" variant="outline">
                      See writers
                    </Button>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-display text-lg font-semibold text-ink">Subjects we cover</h3>
                <p className="mt-1 text-sm text-slate">
                  {current.subjects.length} subjects in this category — click any subject to start an
                  order with that topic pre-selected.
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-2 xs:grid-cols-2 sm:grid-cols-2">
                  {current.subjects.map((sub) => {
                    const typeValue = `${current.title} — ${sub}`;
                    return (
                      <li key={sub}>
                        <Link
                          to={`/order?type=${encodeURIComponent(typeValue)}`}
                          className="group flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm transition hover:border-blue/50 hover:bg-blue-tint/30 hover:shadow-md"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue transition group-hover:scale-125" />
                          <span className="flex-1 leading-snug">{sub}</span>
                          <span className="shrink-0 text-xs font-semibold text-blue opacity-0 transition group-hover:opacity-100">
                            Order →
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-12 sm:py-16">
        <div className="container-app">
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">How ordering works</h2>
          <p className="mt-2 max-w-xl text-sm text-slate sm:text-base">
            Simple path from brief to delivery — the same flow on phone, tablet, or desktop.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-5">
            {HOW.map((h) => (
              <div key={h.n} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue text-sm font-bold text-white">
                  {h.n}
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink">{h.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate">{h.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promises */}
      <section className="border-t border-line bg-ink py-12 text-white sm:py-16">
        <div className="container-app">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">Why clients stay with us</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROMISES.map((p) => (
              <div key={p.title} className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
                <h3 className="font-semibold text-white">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">{p.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10">
            <Button to="/order" className="!bg-white !text-ink hover:!bg-white/90">
              Place your order
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
