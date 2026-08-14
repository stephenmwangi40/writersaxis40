import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import { subscribePublicWriterProfile } from "../../lib/db";

/** Fisher–Yates shuffle — fresh order each visit */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Public writers roster — 12 vetted profiles with specialty, full bio,
 * Unsplash portrait, rating, and completed orders. Card opens a detail popup.
 */
const WRITERS = [
  {
    id: "maya-okoye",
    name: "Maya Okoye",
    specialty: "Business & Pitch Copy",
    rating: 4.9,
    orders: 312,
    location: "Lagos · Remote",
    languages: "English",
    experience: "8 years",
    img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=700&fit=crop&crop=faces",
    bio: "Maya crafts investor narratives, pitch decks, and executive briefs for startups and scale-ups. She spent six years in corporate strategy before turning full-time to client writing. Clients trust her to turn dense product notes into stories that land with boards and VCs. She works in clear, confident prose with tight structure and measurable outcomes baked into every brief.",
  },
  {
    id: "theo-marsh",
    name: "Theo Marsh",
    specialty: "Research Reports",
    rating: 4.8,
    orders: 267,
    location: "London · Remote",
    languages: "English",
    experience: "10 years",
    img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&h=700&fit=crop&crop=faces",
    bio: "Theo delivers literature reviews, white papers, and structured research for academic and industry clients. His background in social science methods shows in careful sourcing, transparent methodology notes, and clean data presentation. He is known for meeting tight deadlines without sacrificing citation quality, and for explaining complex findings in language non-specialists can use.",
  },
  {
    id: "elena-vos",
    name: "Elena Vos",
    specialty: "Brand & Web Copy",
    rating: 5.0,
    orders: 198,
    location: "Amsterdam · Remote",
    languages: "English, Dutch",
    experience: "7 years",
    img: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600&h=700&fit=crop&crop=faces",
    bio: "Elena writes website copy, brand voice guides, and product messaging for consumer and B2B brands. She focuses on clarity, rhythm, and conversion — every line should earn its place. Formerly in-house at a design studio, she collaborates smoothly with product and design teams and delivers copy that ships, not decks that sit unused.",
  },
  {
    id: "sam-rourke",
    name: "Sam Rourke",
    specialty: "PR & Press Kits",
    rating: 4.9,
    orders: 241,
    location: "New York · Remote",
    languages: "English",
    experience: "9 years",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&h=700&fit=crop&crop=faces",
    bio: "Sam builds press releases, media kits, and founder profiles that journalists actually open. He has placed stories for tech, climate, and consumer brands across major outlets. His process starts with a sharp angle, then tight facts and quotable lines. Clients return for launch cycles because the materials stay useful long after the embargo lifts.",
  },
  {
    id: "priya-nair",
    name: "Priya Nair",
    specialty: "Academic Essays & Thesis Support",
    rating: 4.9,
    orders: 356,
    location: "Toronto · Remote",
    languages: "English, Hindi",
    experience: "11 years",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&h=700&fit=crop&crop=faces",
    bio: "Priya supports undergraduate and graduate writers with structure, argumentation, and citation across humanities and social sciences. She emphasizes original analysis and transparent sourcing — never shortcuts. Students and lifelong learners work with her for outlines, full drafts, and revision rounds that strengthen voice while meeting institutional standards.",
  },
  {
    id: "jordan-lee",
    name: "Jordan Lee",
    specialty: "Technical & SaaS Documentation",
    rating: 4.8,
    orders: 189,
    location: "Seoul · Remote",
    languages: "English, Korean",
    experience: "6 years",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=700&fit=crop&crop=faces",
    bio: "Jordan turns complex product behavior into guides, API notes, and onboarding flows engineers and users both trust. He has shipped docs for developer tools and B2B SaaS teams. His writing is precise, example-led, and version-aware so help centers stay accurate as features change. He is comfortable working from wireframes, tickets, or live product walkthroughs.",
  },
  {
    id: "amira-hassan",
    name: "Amira Hassan",
    specialty: "Case Studies & Thought Leadership",
    rating: 5.0,
    orders: 174,
    location: "Dubai · Remote",
    languages: "English, Arabic",
    experience: "8 years",
    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&h=700&fit=crop&crop=faces",
    bio: "Amira interviews stakeholders and shapes case studies, bylines, and executive posts that build credibility. She balances narrative with proof points so readers leave convinced, not only entertained. Marketing and founder teams use her work for sales enablement, LinkedIn, and long-form site content. She is calm under deadline pressure and strong at capturing authentic voice.",
  },
  {
    id: "chris-bennett",
    name: "Chris Bennett",
    specialty: "Grant & Proposal Writing",
    rating: 4.7,
    orders: 152,
    location: "Chicago · Remote",
    languages: "English",
    experience: "12 years",
    img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&h=700&fit=crop&crop=faces",
    bio: "Chris writes funding proposals, RFP responses, and capability statements for nonprofits and small agencies. He understands reviewer psychology: clear need, measurable impact, realistic budgets. Former development officer experience helps him ask the right questions early so drafts are complete, not padded. Clients value his structured outlines and revision discipline.",
  },
  {
    id: "sofia-alvarez",
    name: "Sofia Alvarez",
    specialty: "Creative & Narrative Nonfiction",
    rating: 4.9,
    orders: 208,
    location: "Mexico City · Remote",
    languages: "English, Spanish",
    experience: "9 years",
    img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600&h=700&fit=crop&crop=faces",
    bio: "Sofia writes long-form essays, brand stories, and personal narratives with literary care and commercial clarity. Her work has appeared in independent magazines and client campaigns. She is skilled at finding the emotional center of a brief without losing factual accuracy. Editors and founders hire her when the message must feel human, not templated.",
  },
  {
    id: "marcus-cole",
    name: "Marcus Cole",
    specialty: "SEO Content & Editorial Strategy",
    rating: 4.8,
    orders: 289,
    location: "Austin · Remote",
    languages: "English",
    experience: "7 years",
    img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&h=700&fit=crop&crop=faces",
    bio: "Marcus plans and writes SEO-informed articles, category pages, and editorial calendars that rank and convert. He pairs keyword research with readable structure so pages serve people first. Agency and in-house content teams rely on him for consistent delivery and clean handoff notes. He stays current on search trends without chasing every algorithm rumor.",
  },
  {
    id: "lena-park",
    name: "Lena Park",
    specialty: "Health & Nursing Writing",
    rating: 4.9,
    orders: 221,
    location: "Vancouver · Remote",
    languages: "English, Korean",
    experience: "8 years",
    img: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=600&h=700&fit=crop&crop=faces",
    bio: "Lena specializes in nursing essays, care plans, and health-policy briefs for students and practicing clinicians. She holds a background in public health communication and knows how to balance clinical accuracy with readable structure. Clients return for clear citations, appropriate terminology, and drafts that respect both academic and professional standards under tight clinical schedules.",
  },
  {
    id: "daniel-okafor",
    name: "Daniel Okafor",
    specialty: "Law & Policy Briefs",
    rating: 4.8,
    orders: 163,
    location: "Nairobi · Remote",
    languages: "English, Swahili",
    experience: "9 years",
    img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&h=700&fit=crop&crop=faces",
    bio: "Daniel writes legal research memos, policy briefs, and structured arguments for law students and advocacy teams. He focuses on precise issue-spotting, clean hierarchical structure, and sources that hold up under scrutiny. Former paralegal experience keeps his work practical: readable for non-lawyers when needed, rigorous enough for academic and professional review.",
  },
];

const SPECIALTIES = ["All", ...Array.from(new Set(WRITERS.map((w) => w.specialty)))];

function StarRow({ rating, size = "sm" }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.4;
  const cls = size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5 sm:h-4 sm:w-4";
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < full || (i === full && half);
        return (
          <svg
            key={i}
            viewBox="0 0 20 20"
            className={`${cls} ${filled ? "text-amber-400" : "text-slate-300"}`}
            fill="currentColor"
            aria-hidden
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      })}
      <span className={`ml-1.5 font-semibold tabular-nums text-ink ${size === "lg" ? "text-base" : "text-xs sm:text-sm"}`}>
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

function WriterCard({ writer, onOpen }) {
  return (
    <article
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:border-blue/40 hover:shadow-md focus-within:ring-2 focus-within:ring-blue/40"
      onClick={() => onOpen(writer)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(writer);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View profile for ${writer.name}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-tint sm:aspect-[5/6]">
        <img
          src={writer.img}
          alt={writer.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 pt-12 sm:p-4">
          <p className="text-[0.65rem] font-medium uppercase tracking-wide text-white/80 sm:text-xs">
            {writer.location}
          </p>
          <h2 className="font-display text-lg font-semibold text-white sm:text-xl">{writer.name}</h2>
        </div>
        <span className="absolute right-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[0.65rem] font-semibold text-blue shadow-sm opacity-0 transition group-hover:opacity-100 sm:text-xs">
          View profile
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex max-w-full rounded-full bg-blue-tint/60 px-2.5 py-1 text-[0.7rem] font-semibold text-blue sm:text-xs">
            {writer.specialty}
          </span>
          <StarRow rating={writer.rating} />
        </div>

        <p className="text-sm leading-relaxed text-slate line-clamp-4 sm:line-clamp-5">{writer.bio}</p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3 text-xs sm:text-sm">
          <div>
            <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Orders done</div>
            <div className="font-semibold tabular-nums text-ink">{writer.orders.toLocaleString()}</div>
          </div>
          <span className="text-xs font-semibold text-blue sm:text-sm">Read more →</span>
        </div>
      </div>
    </article>
  );
}

function WriterModal({ writer, onClose }) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!writer) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [writer, onClose]);

  if (!writer) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="writer-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
        aria-label="Close profile"
        onClick={onClose}
      />

      {/* Panel — full height sheet on phone, centered card on larger screens */}
      <div
        ref={panelRef}
        className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl md:max-w-xl lg:max-w-2xl"
      >
        {/* Sticky header */}
        <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3 sm:px-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue">Writer profile</p>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink hover:bg-slate-tint"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* Photo + name band */}
          <div className="relative">
            <div className="aspect-[16/10] overflow-hidden bg-slate-tint sm:aspect-[21/9]">
              <img
                src={writer.img}
                alt={writer.name}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-4 pt-16 sm:px-6 sm:pb-5">
              <p className="text-[0.7rem] font-medium uppercase tracking-wide text-white/85">
                {writer.location}
              </p>
              <h2 id="writer-modal-title" className="font-display text-2xl font-semibold text-white sm:text-3xl">
                {writer.name}
              </h2>
              <p className="mt-0.5 text-sm text-white/90">{writer.specialty}</p>
            </div>
          </div>

          <div className="space-y-5 px-4 py-5 sm:px-6 sm:py-6">
            <div className="flex flex-wrap items-center gap-3">
              <StarRow rating={writer.rating} size="lg" />
              <span className="rounded-full bg-slate-tint px-3 py-1 text-xs font-semibold text-ink">
                {writer.orders.toLocaleString()} orders completed
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-slate-tint/40 px-3 py-2.5">
                <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Experience</div>
                <div className="mt-0.5 text-sm font-semibold text-ink">{writer.experience}</div>
              </div>
              <div className="rounded-xl border border-line bg-slate-tint/40 px-3 py-2.5">
                <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Languages</div>
                <div className="mt-0.5 text-sm font-semibold text-ink">{writer.languages}</div>
              </div>
              <div className="col-span-2 rounded-xl border border-line bg-slate-tint/40 px-3 py-2.5 sm:col-span-1">
                <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Specialty</div>
                <div className="mt-0.5 text-sm font-semibold text-ink">{writer.specialty}</div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink">About</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate sm:text-[0.95rem]">{writer.bio}</p>
            </div>

            <div className="rounded-xl border border-line bg-blue-tint/20 px-4 py-3 text-sm text-ink-soft">
              Matched writers work from a shared order workspace — messages, files, and revisions in one place.
              Payment is released only after you approve the draft.
            </div>
          </div>
        </div>

        {/* Sticky footer CTAs */}
        <div className="flex shrink-0 flex-wrap gap-2 border-t border-line bg-white px-4 py-3 sm:px-6 sm:py-4">
          <Button to="/order" className="flex-1 sm:flex-none">
            Order with this specialty
          </Button>
          <Button variant="outline" className="flex-1 sm:flex-none" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function WritersPage() {
  const [filter, setFilter] = useState("All");
  const [roster, setRoster] = useState(() => shuffle(WRITERS));
  const [selected, setSelected] = useState(null);
  const [liveWriter, setLiveWriter] = useState(null);

  useEffect(() => {
    document.title = "Our Writers — Writers Axis";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "Meet our writing team at Writers Axis — including your assigned specialist. Open any profile for full bio, rating, and orders completed."
      );
    }
    setRoster(shuffle(WRITERS));
  }, []);

  // Live admin/writer name + photo from Settings (settings/publicWriter)
  useEffect(() => {
    return subscribePublicWriterProfile((doc) => {
      if (doc && (doc.name || doc.photoURL)) setLiveWriter(doc);
      else setLiveWriter(null);
    });
  }, []);

  const list = useMemo(() => {
    return filter === "All" ? roster : roster.filter((w) => w.specialty === filter);
  }, [filter, roster]);

  const openWriter = useCallback((w) => setSelected(w), []);
  const closeWriter = useCallback(() => setSelected(null), []);

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="border-b border-line bg-gradient-to-b from-slate-tint/50 to-white py-10 sm:py-14 lg:py-16">
        <div className="container-app">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue">Our writers</p>
          <h1 className="mt-2 max-w-2xl font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl md:text-4xl">
            Vetted specialists for every kind of brief
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            Twelve people who work with us every day — specialists across research, brand, academic,
            technical, health, and narrative writing. Tap any card to read the full profile. Roster
            shuffles so you always see the team fresh.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
            <div className="rounded-xl border border-line bg-white px-3.5 py-2 text-center shadow-sm">
              <div className="font-display text-lg font-semibold text-ink sm:text-xl">{WRITERS.length}</div>
              <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Featured</div>
            </div>
            <div className="rounded-xl border border-line bg-white px-3.5 py-2 text-center shadow-sm">
              <div className="font-display text-lg font-semibold text-ink sm:text-xl">4.9</div>
              <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Avg rating</div>
            </div>
            <div className="rounded-xl border border-line bg-white px-3.5 py-2 text-center shadow-sm">
              <div className="font-display text-lg font-semibold text-ink sm:text-xl">
                {WRITERS.reduce((s, w) => s + w.orders, 0).toLocaleString()}+
              </div>
              <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Orders done</div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters + grid */}
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="container-app">
          <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {SPECIALTIES.map((s) => {
              const active = filter === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilter(s)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-blue text-white shadow-sm"
                      : "border border-line bg-white text-slate hover:border-blue/40 hover:text-ink"
                  }`}
                >
                  {s === "All" ? "All specialties" : s}
                </button>
              );
            })}
          </div>

          <p className="mb-4 text-sm text-slate">
            Showing <strong className="text-ink">{list.length}</strong> writer
            {list.length === 1 ? "" : "s"}
            {filter !== "All" ? (
              <>
                {" "}
                in <strong className="text-ink">{filter}</strong>
              </>
            ) : null}
            <span className="text-slate"> · Tap a card for the full profile</span>
          </p>

          {/*
            Responsive grid:
            - phone: 1 col
            - sm (tablet): 2 cols
            - lg (laptop): 3 cols
            - xl (desktop): 4 cols
          */}
          {/* Live top writer — full profile from Writer Settings */}
          {liveWriter && (liveWriter.name || liveWriter.photoURL) && (
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-blue">
                {liveWriter.title || "Top writer · desk lead"}
              </p>
              <article className="group grid overflow-hidden rounded-2xl border-2 border-blue/25 bg-white shadow-md transition hover:shadow-lg sm:grid-cols-[minmax(0,240px)_1fr] lg:grid-cols-[minmax(0,280px)_1fr]">
                <div className="relative aspect-[4/5] overflow-hidden bg-slate-tint sm:aspect-auto sm:min-h-full">
                  {liveWriter.photoURL ? (
                    <img
                      src={liveWriter.photoURL}
                      alt={liveWriter.name || "Top writer"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[220px] w-full items-center justify-center bg-blue text-5xl font-bold text-white">
                      {String(liveWriter.name || "W")
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-4 pt-12 sm:hidden">
                    <p className="text-[0.65rem] font-medium uppercase tracking-wide text-white/80">
                      {liveWriter.location || "Remote"}
                    </p>
                    <h2 className="font-display text-xl font-semibold text-white">
                      {liveWriter.name || "Your writer"}
                    </h2>
                  </div>
                </div>
                <div className="flex flex-col p-5 sm:p-6 lg:p-7">
                  <div className="hidden sm:block">
                    <p className="text-[0.7rem] font-medium uppercase tracking-wide text-slate">
                      {liveWriter.location || "Remote · Worldwide"}
                    </p>
                    <h2 className="mt-0.5 font-display text-2xl font-semibold text-ink lg:text-3xl">
                      {liveWriter.name || "Your writer"}
                    </h2>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-full bg-blue-tint/70 px-2.5 py-1 text-[0.7rem] font-semibold text-blue sm:text-xs">
                      {liveWriter.specialty || "Lead Writing Specialist"}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-ink">
                      ★ {Number(liveWriter.rating || 4.9).toFixed(1)}
                    </span>
                    <span className="text-xs text-slate">
                      {(Number(liveWriter.orders) || 500).toLocaleString()} orders
                    </span>
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-slate sm:text-[0.95rem]">
                    {liveWriter.bio ||
                      "Top writer on the Writers Axis desk. Handles complex briefs across research, academic, and business writing with clear structure, original analysis, and reliable deadlines. Clients work with this specialist from brief to delivery on a shared order tracker."}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <div className="rounded-xl border border-line bg-slate-tint/40 px-3 py-2">
                      <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Experience</div>
                      <div className="mt-0.5 text-sm font-semibold text-ink">
                        {liveWriter.experience || "10+ years"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-line bg-slate-tint/40 px-3 py-2">
                      <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Languages</div>
                      <div className="mt-0.5 text-sm font-semibold text-ink">
                        {liveWriter.languages || "English"}
                      </div>
                    </div>
                    <div className="col-span-2 rounded-xl border border-line bg-slate-tint/40 px-3 py-2 sm:col-span-1">
                      <div className="text-[0.65rem] font-medium uppercase tracking-wide text-slate">Orders done</div>
                      <div className="mt-0.5 text-sm font-semibold text-ink">
                        {(Number(liveWriter.orders) || 500).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button to="/order">Order with this writer</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        openWriter({
                          id: "desk-lead",
                          name: liveWriter.name || "Desk lead",
                          specialty: liveWriter.specialty || "Lead Writing Specialist",
                          rating: Number(liveWriter.rating) || 4.9,
                          orders: Number(liveWriter.orders) || 500,
                          location: liveWriter.location || "Remote · Worldwide",
                          languages: liveWriter.languages || "English",
                          experience: liveWriter.experience || "10+ years",
                          img:
                            liveWriter.photoURL ||
                            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&h=700&fit=crop&crop=faces",
                          bio:
                            liveWriter.bio ||
                            "Top writer on the Writers Axis desk. Profile is managed in Writer Settings.",
                        })
                      }
                    >
                      Read full profile
                    </Button>
                  </div>
                </div>
              </article>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4 xl:gap-6">
            {list.map((w) => (
              <WriterCard key={w.id} writer={w} onOpen={openWriter} />
            ))}
          </div>

          {list.length === 0 && (
            <div className="rounded-2xl border border-dashed border-line bg-slate-tint/30 px-6 py-12 text-center">
              <p className="text-sm text-slate">No writers in this specialty yet.</p>
              <button
                type="button"
                className="mt-3 text-sm font-semibold text-blue hover:underline"
                onClick={() => setFilter("All")}
              >
                Show all writers
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-line bg-slate-tint/40 py-10 sm:py-14">
        <div className="container-app flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">
              Ready to match with a writer?
            </h2>
            <p className="mt-1.5 text-sm text-slate sm:text-base">
              Share your brief — we assign a vetted specialist and you track every step from your
              dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <Button to="/order">Order now</Button>
            <Button to="/services" variant="outline">
              Browse services
            </Button>
          </div>
        </div>
      </section>

      <WriterModal writer={selected} onClose={closeWriter} />
    </MarketingLayout>
  );
}
