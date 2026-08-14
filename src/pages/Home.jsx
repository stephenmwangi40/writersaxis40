import Button from "../components/ui/Button";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import MarketingLayout from "../components/layout/MarketingLayout";
import PriceCalculator from "../components/marketing/PriceCalculator";
import { useEffect, useMemo, useState } from "react";
import { plainExcerpt } from "../lib/markdown";
import { Link } from "react-router-dom";
import { getDB } from "../lib/db";
import FloatingChat from "../components/marketing/FloatingChat";
import { SERVICE_CATEGORIES } from "../lib/services";
import ServiceIllustration from "../components/marketing/ServiceIcons";
import FaqIllustration from "../components/marketing/FaqIllustration";

const process = [
  {
    n: 1,
    title: "Assigned",
    desc: "Your brief is matched to a vetted writer within hours.",
    icon: (
      <svg viewBox="0 0 64 64" className="h-12 w-12 sm:h-14 sm:w-14" fill="none" aria-hidden>
        <circle cx="32" cy="32" r="28" fill="#eaf3ff" />
        <circle cx="32" cy="32" r="28" stroke="#007BFF" strokeWidth="1.5" strokeOpacity="0.35" />
        <path d="M20 33l7 7 15-16" stroke="#007BFF" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="48" cy="16" r="7" fill="#FFD700" stroke="#c9a600" strokeWidth="1.2" />
        <path d="M48 13v6M45 16h6" stroke="#12151a" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
      </svg>
    ),
  },
  {
    n: 2,
    title: "Drafting",
    desc: "Your writer works the brief; you can message anytime.",
    icon: (
      <svg viewBox="0 0 64 64" className="h-12 w-12 sm:h-14 sm:w-14" fill="none" aria-hidden>
        <rect x="12" y="8" width="32" height="44" rx="4" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
        <path d="M20 20h16M20 28h16M20 36h10" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        <path d="M36 40l12-12 5 5-12 12-6 1.5 1.5-6.5z" fill="#FFD700" stroke="#c9a600" strokeWidth="1.1" />
        <circle cx="18" cy="48" r="2" fill="#007BFF" opacity="0.4" />
      </svg>
    ),
  },
  {
    n: 3,
    title: "Review",
    desc: "You review the draft and request changes if needed.",
    icon: (
      <svg viewBox="0 0 64 64" className="h-12 w-12 sm:h-14 sm:w-14" fill="none" aria-hidden>
        <rect x="8" y="14" width="36" height="32" rx="4" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
        <circle cx="26" cy="30" r="8" stroke="#007BFF" strokeWidth="2" />
        <path d="M32 36l10 10" stroke="#007BFF" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M14 22h8" stroke="#FFD700" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="42" y="12" width="14" height="18" rx="2" fill="#fff" stroke="#007BFF" strokeWidth="1.2" opacity="0.9" />
        <path d="M45 18h8M45 23h6" stroke="#007BFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      </svg>
    ),
  },
  {
    n: 4,
    title: "Delivered",
    desc: "Final files land in your dashboard, ready to use.",
    icon: (
      <svg viewBox="0 0 64 64" className="h-12 w-12 sm:h-14 sm:w-14" fill="none" aria-hidden>
        <path d="M16 22h28v24a4 4 0 01-4 4H20a4 4 0 01-4-4V22z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
        <path d="M22 22V16a10 10 0 0120 0v6" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
        <path d="M26 36l5 5 10-11" stroke="#16a34a" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="48" cy="16" r="6" fill="#FFD700" />
        <path d="M48 13.5v5M45.5 16h5" stroke="#12151a" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
      </svg>
    ),
  },
];

const writers = [
  { name: "Maya Okoye", craft: "Business & Pitch Copy", rating: "4.9", reviews: 212, img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=faces" },
  { name: "Theo Marsh", craft: "Research Reports", rating: "4.8", reviews: 167, img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop&crop=faces" },
  { name: "Elena Vos", craft: "Brand & Web Copy", rating: "5.0", reviews: 98, img: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&h=400&fit=crop&crop=faces" },
  { name: "Sam Rourke", craft: "PR & Press Kits", rating: "4.9", reviews: 140, img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=faces" },
];

const testimonials = [
  { quote: "Our investor narrative went through two rounds of edits and still landed two days early. The order tracker made status calls unnecessary.", name: "Amara Chen", company: "Brightleaf Co.", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces" },
  { quote: "Having one dedicated writer for the whole engagement — not a new face each week — raised the quality of every piece we shipped.", name: "Deacon Frost", company: "Northline", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces" },
  { quote: "Funds only released after I approved the draft. That made paying up front feel safe for a first project with a new team.", name: "Priya Nair", company: "Quillworks", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces" },
  { quote: "We briefed a research report on Friday and had a clean draft by Wednesday. In-order chat kept scope tight the whole time.", name: "Jordan Lee", company: "Helix Labs", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces" },
  { quote: "Reference files, drafts, and notes lived in one workspace. Nothing got lost in email threads between my team and the writer.", name: "Sofia Reyes", company: "Cascade Media", img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces" },
  { quote: "Pricing was locked at the brief stage with no surprise add-ons. We booked the same writer for three follow-on projects.", name: "Marcus Webb", company: "Oak & Iron", img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces" },
  { quote: "I left revision notes on the order at lunch; the updated draft was back before close of business the same day.", name: "Nina Patel", company: "Lumen Studio", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces" },
  { quote: "The status ribbon on the dashboard always matched what we heard from the writer. We stopped chasing updates entirely.", name: "Chris Okonkwo", company: "Vertex Advisors", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=faces" },
];

const faqs = [
  { q: "How fast is a writer assigned?", a: "Most briefs are matched to a vetted writer within a few hours on business days. You'll see the order move to \"Assigned\" on your dashboard the moment it happens." },
  { q: "Can I request changes after delivery?", a: "Yes. Every plan includes revision rounds, and you can request a revision straight from the order page — your writer is notified immediately with your notes." },
  { q: "Is my payment protected?", a: "Card payments are held securely and only released to the writer once you've approved the final draft, so there's no risk in paying up front." },
  { q: "Can I upload my own reference files?", a: "Yes — when you submit a brief you can optionally attach reference documents, and your writer can upload finished drafts back to the same order for you to review." },
  { q: "How do I become a writer on the platform?", a: "Writer accounts are set up by our team after a short review of your portfolio. Once live, you get your own desk with earnings tracking, a customer list, and full order control." },
];

function Eyebrow({ children, className = "" }) {
  return (
    <span className={`mb-3 inline-flex items-center gap-2 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-blue ${className}`}>
      <span className="inline-block h-0.5 w-4 bg-gold" />
      {children}
    </span>
  );
}

function useLiveFaqs() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const on = () => setTick((n) => n + 1);
    window.addEventListener("inkwell-db-updated", on);
    const id = setInterval(on, 2500);
    return () => {
      window.removeEventListener("inkwell-db-updated", on);
      clearInterval(id);
    };
  }, []);
  return useMemo(() => {
    try {
      const list = getDB().faqs || [];
      if (!list.length) return null;
      return [...list].sort(
        (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)
      );
    } catch {
      return null;
    }
  }, [tick]);
}

export default function Home() {
  const liveFaqs = useLiveFaqs();
  useEffect(() => {
    document.title = "Writers Axis — Professional Writers Matched to Your Brief, On Deadline";
  }, []);
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="section overflow-hidden pb-12 pt-10 sm:pt-14 lg:pt-16">
          <div className="container-app">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <Eyebrow>Professional writing, on schedule</Eyebrow>
                <h1 className="font-display text-[2.1rem] font-semibold leading-[1.15] tracking-tight text-ink sm:text-[2.6rem] lg:text-[3rem]">
                  A real writer. A visible timeline. Work that lands.
                </h1>
                <p className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-ink-soft">
                  Matched to a vetted professional for business copy, research, and content — then tracked on one shared order from brief to final delivery.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button to="/order" size="lg">Order Now — free brief</Button>
                  <Button to="/process" variant="outline" size="lg">How it works</Button>
                </div>
                <div className="mt-8 flex items-center gap-3">
                  <div className="flex">
                    {[
                      "https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg",
                      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces",
                      "https://images.pexels.com/photos/18867834/pexels-photo-18867834.jpeg",
                    ].map((src, i) => (
                      <img
                        key={src}
                        src={src}
                        alt="Client avatar"
                        className={`h-9 w-9 rounded-full border-2 border-white object-cover shadow-sm ${i ? "-ml-2.5" : ""}`}
                        width={36}
                        height={36}
                        loading="lazy"
                      />
                    ))}
                  </div>
                  <span className="text-[0.84rem] text-slate">
                    <strong className="font-semibold text-ink">2,300+</strong> briefs delivered on deadline
                  </span>
                </div>
              </div>

              <div className="relative mx-auto max-w-[420px] lg:ml-auto">
                <div className="aspect-[4/5] overflow-hidden rounded-[20px] bg-slate-tint shadow-[0_4px_12px_rgba(18,21,26,.04),0_24px_56px_rgba(18,21,26,.12)]">
                  <img
                    src="https://images.pexels.com/photos/1098656/pexels-photo-1098656.jpeg"
                    alt="Writer working at a desk with notes and a laptop"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute left-[-8px] top-4 w-[min(210px,88%)] rounded-xl border border-line/90 bg-white p-3.5 shadow-[0_10px_36px_rgba(18,21,26,.14)] sm:left-[-36px] sm:w-[230px] sm:p-4">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-blue-tint text-base font-bold text-blue-dark">✓</span>
                    <div className="min-w-0">
                      <strong className="block text-[0.84rem] font-semibold leading-tight text-ink">Draft approved</strong>
                      <span className="mt-0.5 block text-[0.72rem] text-slate">Market whitepaper · 12 pages</span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-slate-tint px-2 py-0.5 text-[0.65rem] font-medium text-ink-soft">On time</span>
                        <span className="rounded-full bg-blue-tint px-2 py-0.5 text-[0.65rem] font-medium text-blue-dark">Revision 1</span>
                      </div>
                      <p className="mt-2 text-[0.7rem] leading-snug text-slate">Writer Maya · delivered 2 days early</p>
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-6 right-[-6px] w-[min(210px,88%)] rounded-xl border border-line/90 bg-white p-3.5 shadow-[0_10px_36px_rgba(18,21,26,.14)] sm:right-[-28px] sm:w-[230px] sm:p-4">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-blue-tint text-base font-bold text-blue-dark">$</span>
                    <div className="min-w-0">
                      <strong className="block text-[0.84rem] font-semibold leading-tight text-ink">$520 paid</strong>
                      <span className="mt-0.5 block text-[0.72rem] text-slate">Secure card · Whop checkout</span>
                      <div className="mt-2 flex items-center gap-2 text-[0.7rem] text-slate">
                        <span className="inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                        Funds released after approval
                      </div>
                      <p className="mt-1.5 text-[0.7rem] leading-snug text-slate">Receipt in dashboard · PDF available</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature teasers */}
        <section className="pb-12 sm:pb-16">
          <div className="container-app">
            <div className="mkt-grid-3">
              {[
                { title: "Shared order workspace", body: "Clients and writers work from the same project view — files, messages, and status in one place." },
                { title: "Upload any file", body: "Attach briefs, references, or finished drafts at every stage, right inside the order." },
                { title: "One-click revisions", body: "Request changes from the order page. Notes stay linked to the same job." },
              ].map((f) => (
                <div key={f.title} className="rounded-2xl border border-line bg-white p-6 transition hover:border-blue/35 hover:shadow-[0_8px_28px_rgba(0,123,255,.06)] sm:p-7">
                  <strong className="mb-2.5 block text-[1.02rem] font-semibold tracking-tight text-ink">{f.title}</strong>
                  <p className="m-0 text-[0.925rem] leading-relaxed text-slate">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Logo strip */}
        <section className="pb-10">
          <div className="container-app">
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-60 sm:gap-x-14">
              {["Northline", "Brightleaf", "Quillworks", "Marden & Co", "Fenwick Labs"].map((n) => (
                <span key={n} className="font-display text-lg font-semibold tracking-tight text-ink-soft sm:text-xl">{n}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Services — 10 categories with subjects */}
        <section id="services" className="section bg-slate-tint py-14 sm:py-16 lg:py-20">
          <div className="container-app">
            <ServicesSection />
          </div>
        </section>

        {/* Process */}
        <section id="process" className="section py-14 sm:py-16 lg:py-20">
          <div className="container-app">
            <div className="mb-10 max-w-xl">
              <Eyebrow>How it works</Eyebrow>
              <h2 className="font-display text-[1.75rem] font-semibold tracking-tight text-ink sm:text-[2rem]">
                One ribbon tracks every order, start to finish
              </h2>
              <p className="mt-3 text-ink-soft">The same four stages on your dashboard and your writer’s — no guessing, no status calls.</p>
            </div>
            <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Desktop connector line behind steps */}
              <div
                className="pointer-events-none absolute left-[12%] right-[12%] top-[2.75rem] hidden h-0.5 bg-gradient-to-r from-blue/20 via-gold/40 to-blue/20 lg:block"
                aria-hidden
              />
              {process.map((p) => (
                <div key={p.n} className="relative rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="shrink-0">{p.icon}</div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue text-sm font-bold text-white ring-4 ring-white">
                      {p.n}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-ink">{p.title}</h3>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-slate">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Built for both */}
        <section className="section bg-slate-tint py-14 sm:py-16">
          <div className="container-app">
            <div className="mb-8 max-w-xl">
              <Eyebrow>Platform</Eyebrow>
              <h2 className="font-display text-[1.75rem] font-semibold tracking-tight text-ink sm:text-[2rem]">
                Built for both sides
              </h2>
              <p className="mt-3 text-ink-soft">A dashboard for clients. A desk for writers. One shared order.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { t: "Live order tracking", d: "See exactly which stage a job is in — always in sync." },
                { t: "Direct messaging", d: "Talk inside the order. No separate inboxes or lost threads." },
                { t: "Secure checkout", d: "Funds held until the draft is approved. Fair for both sides." },
                { t: "Writer earnings & charts", d: "Dedicated payout dashboard, performance insights, and full control of your desk." },
              ].map((f) => (
                <div key={f.t} className="flex gap-3 rounded-2xl border border-line bg-white p-5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-tint text-xs font-bold text-blue-dark">✓</span>
                  <div>
                    <strong className="block text-ink">{f.t}</strong>
                    <p className="mt-1 text-[0.9rem] text-slate">{f.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/signup">Create client account</Button>
              <Button to="/samples" variant="outline">Browse samples</Button>
            </div>
          </div>
        </section>

        {/* Writers */}
        <section id="writers" className="section py-14 sm:py-16 lg:py-20">
          <div className="container-app">
            <div className="mb-10 max-w-xl">
              <Eyebrow>Our writers</Eyebrow>
              <h2 className="font-display text-[1.75rem] font-semibold tracking-tight text-ink sm:text-[2rem]">Meet a few of the desk</h2>
              <p className="mt-3 text-ink-soft">Writers apply, get vetted by craft, and run their own schedule from a dedicated dashboard — with earnings tracking and direct client messaging.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {writers.map((w) => (
                <div key={w.name} className="overflow-hidden rounded-2xl border border-line bg-white text-center shadow-sm">
                  <img src={w.img} alt={`Portrait of ${w.name}`} className="aspect-square w-full object-cover" loading="lazy" width={400} height={400} />
                  <div className="p-4">
                    <h3 className="font-display text-lg font-semibold text-ink">{w.name}</h3>
                    <p className="text-sm text-slate">{w.craft}</p>
                    <p className="mt-2 text-sm font-medium text-ink">★★★★★ {w.rating} <span className="font-normal text-slate">({w.reviews})</span></p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { n: "2,300+", l: "Projects delivered" },
                { n: "98%", l: "On-time delivery" },
                { n: "180+", l: "Vetted writers" },
                { n: "4.9/5", l: "Average client rating" },
              ].map((s) => (
                <div key={s.l} className="rounded-xl border border-line bg-white p-4 text-center">
                  <div className="font-display text-2xl font-semibold text-ink sm:text-3xl">{s.n}</div>
                  <div className="mt-1 text-xs text-slate sm:text-sm">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials — 8 unique cards, one horizontal scroll row */}
        <section id="testimonials" className="section bg-slate-tint py-14 sm:py-16">
          <div className="container-app">
            <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <Eyebrow>Client stories</Eyebrow>
                <h2 className="font-display text-[1.75rem] font-semibold tracking-tight text-ink sm:text-[2rem]">What clients say after delivery</h2>
              </div>
              <p className="text-sm text-slate sm:pb-1">Swipe or scroll sideways →</p>
            </div>
          </div>
          <div className="relative">
            <div
              className="testimonials-scroll flex gap-3 overflow-x-auto overscroll-x-contain px-4 pb-5 sm:gap-4 sm:px-6 md:gap-5 lg:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"
              style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
              role="list"
              aria-label="Client testimonials"
            >
              {testimonials.map((t) => (
                <article
                  key={t.name}
                  role="listitem"
                  className="w-[min(88vw,300px)] shrink-0 rounded-2xl border border-line bg-white p-5 shadow-sm sm:w-[280px] sm:p-6 md:w-[300px] lg:w-[320px]"
                  style={{ scrollSnapAlign: "start" }}
                >
                  <div className="mb-3 text-gold" aria-hidden>★★★★★</div>
                  <p className="min-h-[6rem] text-[0.92rem] leading-relaxed text-ink-soft sm:text-[0.95rem]">“{t.quote}”</p>
                  <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                    <img src={t.img} alt="" className="h-10 w-10 rounded-full object-cover" width={40} height={40} loading="lazy" />
                    <div className="min-w-0">
                      <strong className="block truncate text-sm text-ink">{t.name}</strong>
                      <span className="block truncate text-xs text-slate">{t.company}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="section py-14 sm:py-16 lg:py-20">
          <div className="container-app">
            <div className="mb-10 max-w-xl text-center mx-auto">
              <Eyebrow className="justify-center">Pricing</Eyebrow>
              <h2 className="font-display text-[1.75rem] font-semibold tracking-tight text-ink sm:text-[2rem]">Simple per-project pricing</h2>
              <p className="mt-3 text-ink-soft">Priced by scope at the brief stage — no subscriptions, no surprise add-ons.</p>
            </div>
            <div className="grid gap-5 lg:grid-cols-3">
              {/* Starter */}
              <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                <h3 className="font-display text-xl font-semibold text-ink">Starter</h3>
                <p className="mt-1 text-sm text-slate">For short, single-deliverable briefs.</p>
                <div className="mt-5 font-display text-3xl font-semibold text-ink">$0.09 <span className="text-base font-normal text-slate">/word</span></div>
                <ul className="mt-5 space-y-2 text-sm text-ink-soft">
                  <li>Up to 1,500 words</li>
                  <li>Standard 5-day turnaround</li>
                  <li>1 revision round</li>
                  <li>Email support</li>
                </ul>
                <Button to="/order" variant="outline" className="mt-6 w-full">Start a project</Button>
              </div>
              {/* Professional */}
              <div className="relative rounded-2xl border-2 border-blue bg-white p-6 shadow-md sm:p-8">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue px-3 py-0.5 text-xs font-semibold text-white">Most popular</span>
                <h3 className="font-display text-xl font-semibold text-ink">Professional</h3>
                <p className="mt-1 text-sm text-slate">For ongoing business and research work.</p>
                <div className="mt-5 font-display text-3xl font-semibold text-ink">$0.14 <span className="text-base font-normal text-slate">/word</span></div>
                <ul className="mt-5 space-y-2 text-sm text-ink-soft">
                  <li>Unlimited length</li>
                  <li>3-day priority turnaround</li>
                  <li>3 revision rounds</li>
                  <li>Dedicated writer</li>
                  <li>Direct messaging</li>
                </ul>
                <Button to="/order" className="mt-6 w-full">Start a project</Button>
              </div>
              {/* Enterprise */}
              <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                <h3 className="font-display text-xl font-semibold text-ink">Enterprise</h3>
                <p className="mt-1 text-sm text-slate">For teams with recurring content needs.</p>
                <div className="mt-5 font-display text-3xl font-semibold text-ink">Custom</div>
                <ul className="mt-5 space-y-2 text-sm text-ink-soft">
                  <li>Dedicated writer pool</li>
                  <li>Same-day rush available</li>
                  <li>Unlimited revisions</li>
                  <li>Priority account manager</li>
                </ul>
                <Button href="mailto:writersaxis1@gmail.com" variant="outline" className="mt-6 w-full">Talk to sales</Button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        
        {/* Estimate + featured content */}
        <section className="section bg-white py-14 sm:py-16 lg:py-20">
          <div className="container-app">
            <div className="grid items-stretch gap-8 lg:grid-cols-2 lg:gap-12">
              <div className="flex h-full min-h-0 flex-col">
                <PriceCalculator />
              </div>
              <div className="flex h-full min-h-0 flex-col">
                <FeaturedContent />
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="section bg-slate-tint py-14 sm:py-16">
          <div className="container-app">
            <div className="mb-8 max-w-xl sm:mb-10 lg:max-w-none">
              <Eyebrow>FAQ</Eyebrow>
              <h2 className="font-display text-[1.75rem] font-semibold tracking-tight text-ink sm:text-[2rem]">Common questions before you start</h2>
              <p className="mt-3 max-w-xl text-ink-soft">Still unsure? Send us a brief anyway — the first conversation with a writer is free.</p>
            </div>
            <div className="grid items-center gap-8 md:grid-cols-[1fr_minmax(200px,280px)] md:gap-10 lg:grid-cols-[1fr_minmax(240px,320px)] lg:gap-14">
              <div className="min-w-0 space-y-3">
                {(liveFaqs || faqs).map((f, i) => {
                  const q = f.question || f.q;
                  const a = f.answer || f.a;
                  return (
                    <details key={f.id || q} className="group rounded-xl border border-line bg-white open:shadow-sm" open={i === 0}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 font-semibold text-ink marker:content-none sm:px-5 sm:py-4 [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0 text-[0.95rem] sm:text-base">{q}</span>
                        <span className="shrink-0 text-slate transition group-open:rotate-180">▾</span>
                      </summary>
                      <p className="whitespace-pre-wrap border-t border-line px-4 py-3.5 text-[0.9rem] leading-relaxed text-ink-soft sm:px-5 sm:py-4 sm:text-[0.95rem]">{a}</p>
                    </details>
                  );
                })}
              </div>
              <div className="order-first flex justify-center md:order-none md:justify-end">
                <FaqIllustration className="w-full" />
              </div>
            </div>
          </div>
        </section>

        {/* CTA band */}
        <section className="py-12 sm:py-16">
          <div className="container-app">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-ink px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10 sm:py-10">
              <div>
                <h2 className="font-display text-2xl font-semibold sm:text-[1.75rem]">Ready to hand off the first draft?</h2>
                <p className="mt-2 text-[#c9ccd1]">Tell us the brief — a vetted writer is matched within hours.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button to="/order" variant="gold">Order Now</Button>
                <Button to="/contact" variant="outline" className="!border-white/35 !text-white hover:!border-white hover:!bg-white/10">
                  Contact us
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <FloatingChat />
    </div>
  );
}



const SERVICES_PAGE_SIZE = 6;

function ServicesSection() {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(SERVICE_CATEGORIES.length / SERVICES_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const items = SERVICE_CATEGORIES.slice((safePage - 1) * SERVICES_PAGE_SIZE, safePage * SERVICES_PAGE_SIZE);

  return (
    <>
      <div className="mb-8 max-w-2xl sm:mb-10">
        <Eyebrow>Services</Eyebrow>
        <h2 className="font-display text-[1.75rem] font-semibold tracking-tight text-ink sm:text-[2rem]">
          Ten categories. Specialists for every subject.
        </h2>
        <p className="mt-3 text-ink-soft">
          From science and statistics software to nursing, law, and professional writing — pick a category and brief a matched writer.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
        {items.map((s) => (
          <article
            key={s.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:shadow-md"
          >
            <ServiceIllustration id={s.id} className="h-[130px] w-full sm:h-[150px]" />
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <div className="text-xs font-bold tracking-wider text-blue">{s.num}</div>
              <h3 className="mt-1 font-display text-base font-semibold leading-snug text-ink sm:text-lg">
                {s.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate">{s.desc}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {s.subjects.slice(0, 8).map((sub) => {
                  const typeValue = `${s.title} — ${sub}`;
                  return (
                    <li key={sub}>
                      <Link
                        to={`/order?type=${encodeURIComponent(typeValue)}`}
                        className="inline-block rounded-full border border-line bg-slate-tint/50 px-2 py-0.5 text-[0.68rem] text-ink-soft transition hover:border-blue/50 hover:bg-blue-tint/40 hover:text-blue"
                      >
                        {sub}
                      </Link>
                    </li>
                  );
                })}
                {s.subjects.length > 8 && (
                  <li>
                    <Link
                      to="/services"
                      className="inline-block rounded-full border border-line bg-white px-2 py-0.5 text-[0.68rem] font-medium text-blue hover:bg-blue-tint/30"
                    >
                      +{s.subjects.length - 8} more
                    </Link>
                  </li>
                )}
              </ul>
              <div className="mt-auto pt-4">
                <Button to="/services" size="sm" variant="outline" className="w-full sm:w-auto">
                  View all subjects
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 hover:border-blue"
          >
            Previous
          </button>
          <span className="text-sm text-slate">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 hover:border-blue"
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}

function FeaturedContent() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const fn = () => setTick((n) => n + 1);
    window.addEventListener("inkwell-db-updated", fn);
    return () => window.removeEventListener("inkwell-db-updated", fn);
  }, []);
  const { latestBlogs, sample } = useMemo(() => {
    try {
      const db = getDB();
      const blogs = [...(db.blogs || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      const samples = db.samples || [];
      return { latestBlogs: blogs.slice(0, 3), sample: samples[0] };
    } catch {
      return { latestBlogs: [], sample: null };
    }
  }, [tick]);

  const featured = latestBlogs[0];
  const rest = latestBlogs.slice(1);

  return (
    <div className="flex h-full flex-col space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-slate">Journal</p>
          <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">From the desk</h3>
        </div>
        <Link to="/blogs" className="text-sm font-semibold text-blue hover:underline">
          All posts →
        </Link>
      </div>

      {featured ? (
        <div className="space-y-3">
          <Link
            to="/blogs"
            className="group block overflow-hidden rounded-2xl border border-line bg-white transition hover:border-blue/30"
          >
            {featured.imageUrl && (
              <div className="aspect-[16/9] overflow-hidden bg-slate-tint">
                <img
                  src={featured.imageUrl}
                  alt=""
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
            )}
            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.7rem] text-slate">
                <span className="font-medium text-ink-soft">{featured.author}</span>
                <span aria-hidden>·</span>
                <time dateTime={featured.date}>{featured.date}</time>
              </div>
              <h4 className="mt-1.5 font-display text-base font-semibold leading-snug text-ink group-hover:text-blue-dark sm:text-lg">
                {featured.title}
              </h4>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                {plainExcerpt(featured.body, 140)}
              </p>
              <span className="mt-3 inline-block text-sm font-semibold text-blue">Read article →</span>
            </div>
          </Link>

          {rest.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {rest.map((b) => (
                <Link
                  key={b.id}
                  to="/blogs"
                  className="group flex gap-3 rounded-xl border border-line bg-white p-3 transition hover:border-blue/30"
                >
                  {b.imageUrl ? (
                    <img src={b.imageUrl} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-tint text-[0.65rem] text-slate">
                      Post
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[0.65rem] text-slate">{b.date}</div>
                    <div className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-ink group-hover:text-blue-dark">
                      {b.title}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-line bg-white px-5 py-8 text-center text-sm text-slate">
          Posts will appear here once published from the writer desk.
        </p>
      )}

      {sample && (
        <Link
          to={`/samples/${sample.id}`}
          className="block rounded-xl border border-line border-dashed bg-slate-tint/30 px-4 py-3.5 transition hover:border-blue/40"
        >
          <div className="text-[0.65rem] font-semibold uppercase tracking-wide text-slate">Sample</div>
          <div className="mt-0.5 text-sm font-semibold text-ink">{sample.title}</div>
          <p className="mt-1 line-clamp-1 text-xs text-ink-soft">{plainExcerpt(sample.paper, 100)}</p>
        </Link>
      )}
    </div>
  );
}
