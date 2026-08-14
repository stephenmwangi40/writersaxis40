import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import RichContent from "../../components/ui/RichContent";
import { plainExcerpt } from "../../lib/markdown";
import { getDB } from "../../lib/db";
import { SamplesHeroSvg, SampleCardIcon } from "../../components/marketing/MarketingIllustrations";

const PAGE_SIZE = 6;

function useSamples() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const onStorage = () => setTick((n) => n + 1);
    window.addEventListener("storage", onStorage);
    window.addEventListener("inkwell-db-updated", onStorage);
    const id = setInterval(onStorage, 2500);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("inkwell-db-updated", onStorage);
      clearInterval(id);
    };
  }, []);
  return useMemo(() => {
    try {
      return getDB().samples || [];
    } catch {
      return [];
    }
  }, [tick]);
}

export default function SamplesPage() {
  const samples = useSamples();
  const navigate = useNavigate();
  const categories = useMemo(() => {
    const set = new Set(samples.map((s) => s.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [samples]);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = filter === "All" ? samples : samples.filter((s) => s.category === filter);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((s) => {
        const hay = [s.title, s.category, s.subcategory, s.paper]
          .map((x) => String(x || "").toLowerCase())
          .join(" ");
        return hay.includes(q);
      });
    }
    return list;
  }, [samples, filter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [filter, query]);

  return (
    <MarketingLayout>
      <section className="border-b border-line bg-gradient-to-b from-slate-tint/40 to-white">
        <div className="container-app grid items-center gap-8 px-4 py-10 sm:py-14 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate">Portfolio</p>
            <h1 className="mt-2 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
              Writing samples
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
              Real-style briefs by category. Open any card for the full sample.
            </p>
            <div className="mt-6 max-w-md">
              <label className="sr-only" htmlFor="sample-search">Search samples</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" aria-hidden>
                  ⌕
                </span>
                <input
                  id="sample-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search titles, categories, content…"
                  className="w-full rounded-full border border-line bg-slate-tint/40 py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition focus:border-blue focus:bg-white"
                />
              </div>
            </div>
          </div>
          <div className="hidden justify-center sm:flex lg:justify-end">
            <SamplesHeroSvg className="h-36 w-full max-w-xs sm:h-44" />
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12 lg:py-14">
        <div className="container-app px-4 sm:px-5 md:px-6">
          <div className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1 sm:mb-8 sm:flex-wrap sm:overflow-visible">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFilter(c)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  filter === c
                    ? "bg-blue text-white shadow-sm"
                    : "border border-line bg-white text-ink-soft hover:border-blue"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white px-4 py-16 text-center text-slate">
              {query.trim()
                ? `No samples match “${query}”.`
                : "No samples in this category yet."}
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
                {pageItems.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => navigate(`/samples/${s.id}`)}
                    className="group flex flex-col rounded-2xl border border-line bg-white p-5 text-left transition hover:border-blue/40 hover:shadow-sm"
                  >
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div className="text-[0.65rem] font-bold uppercase tracking-wider text-blue">
                        {s.category}
                        {s.subcategory ? ` · ${s.subcategory}` : ""}
                      </div>
                      <SampleCardIcon className="h-9 w-9 shrink-0 opacity-80 transition group-hover:opacity-100" />
                    </div>
                    <h2 className="mt-1 font-display text-base font-semibold text-ink group-hover:text-blue-dark sm:text-lg">
                      {s.title}
                    </h2>
                    <p className="mt-2 line-clamp-4 flex-1 text-sm leading-relaxed text-ink-soft">
                      {plainExcerpt(s.paper, 140)}
                    </p>
                    <span className="mt-4 text-sm font-semibold text-blue">Read full sample →</span>
                  </button>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 hover:border-blue"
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
                    className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 hover:border-blue"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}

          <div className="mt-12 overflow-hidden rounded-2xl border border-line bg-slate-tint/40 px-5 py-8 text-center sm:px-8 sm:py-10">
            <h2 className="font-display text-lg font-semibold text-ink sm:text-2xl">
              Need work like this for your brief?
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-ink-soft">
              Matched to a vetted writer — transparent pricing, tracked end to end.
            </p>
            <div className="mt-5 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center sm:gap-3">
              <Button to="/order" className="w-full sm:w-auto">Order now</Button>
              <Button to="/process" variant="outline" className="w-full sm:w-auto">How it works</Button>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}

export function SampleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const samples = useSamples();
  const sample = samples.find((s) => s.id === id);
  const related = samples.filter((s) => s.id !== id && s.category === sample?.category).slice(0, 3);

  if (!sample) {
    return (
      <MarketingLayout>
        <section className="py-16 sm:py-24">
          <div className="container-app max-w-lg px-4 text-center">
            <h1 className="font-display text-xl font-semibold text-ink sm:text-2xl">Sample not found</h1>
            <p className="mt-2 text-sm text-ink-soft sm:text-base">It may have been removed or the link is outdated.</p>
            <Button to="/samples" className="mt-6">Back to samples</Button>
          </div>
        </section>
      </MarketingLayout>
    );
  }

  return (
    <MarketingLayout>
      <section className="border-b border-line bg-white">
        <div className="container-app py-6 sm:py-10 lg:py-12">
          <button
            type="button"
            onClick={() => navigate("/samples")}
            className="mb-3 text-sm font-semibold text-blue hover:underline sm:mb-4"
          >
            ← All samples
          </button>
          <div className="max-w-3xl">
            <div className="text-[0.65rem] font-bold uppercase tracking-wider text-blue sm:text-xs">
              {sample.category}
              {sample.subcategory ? ` · ${sample.subcategory}` : ""}
            </div>
            <h1 className="mt-2 font-display text-xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-4xl">
              {sample.title}
            </h1>
            <div className="mt-5 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:gap-3">
              <Button to="/order" className="w-full sm:w-auto">Start a project like this</Button>
              <Button to="/pricing" variant="outline" className="w-full sm:w-auto">Pricing</Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12 lg:py-14">
        <div className="container-app">
          <div className="sample-detail-layout">
            <article className="min-w-0">
              <div className="rounded-xl border border-line bg-white p-4 shadow-sm sm:rounded-2xl sm:p-6 lg:p-8">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate sm:mb-4 sm:text-sm">
                  Sample paper
                </h2>
                <div className="space-y-3 text-[0.95rem] leading-relaxed text-ink-soft sm:space-y-4 sm:text-[1.05rem]">
                  <RichContent content={sample.paper || ""} />
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-line bg-slate-tint/50 p-5 sm:mt-8 sm:rounded-2xl sm:p-6 lg:p-8">
                <h3 className="font-display text-lg font-semibold text-ink sm:text-xl">Commission similar work</h3>
                <p className="mt-2 text-sm text-ink-soft">
                  Tell us the brief — we’ll match a specialist.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row">
                  <Button to="/order" className="w-full sm:w-auto">Order now</Button>
                  <Button to="/blogs" variant="outline" className="w-full sm:w-auto">Read the blog</Button>
                </div>
              </div>
            </article>

            <aside className="space-y-4">
              <div className="rounded-xl border border-line bg-white p-4 sm:rounded-2xl sm:p-5">
                <h3 className="text-sm font-semibold text-ink">At a glance</h3>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate">Category</dt>
                    <dd className="font-medium text-ink">{sample.category}</dd>
                  </div>
                  {sample.subcategory && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate">Type</dt>
                      <dd className="text-right font-medium text-ink">{sample.subcategory}</dd>
                    </div>
                  )}
                </dl>
                <Button to="/order" className="mt-4 w-full" size="sm">
                  Start project
                </Button>
              </div>

              {related.length > 0 && (
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate sm:text-sm">
                    More in {sample.category}
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                    {related.map((r) => (
                      <Link
                        key={r.id}
                        to={`/samples/${r.id}`}
                        className="block rounded-xl border border-line bg-white p-3 transition hover:border-blue/40"
                      >
                        <div className="text-[0.65rem] font-semibold uppercase tracking-wide text-blue">
                          {r.subcategory || r.category}
                        </div>
                        <div className="mt-1 text-sm font-medium text-ink">{r.title}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
