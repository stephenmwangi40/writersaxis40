import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import RichContent from "../../components/ui/RichContent";
import { plainExcerpt } from "../../lib/markdown";
import { getDB } from "../../lib/db";

const PAGE_SIZE = 6;
const RECENT_KEY = "inkwell-recent-blogs";
const RECENT_MAX = 12;

function readRecentIds() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.map(String) : [];
  } catch {
    return [];
  }
}

function pushRecentId(id) {
  if (!id) return;
  try {
    const prev = readRecentIds().filter((x) => x !== String(id));
    const next = [String(id), ...prev].slice(0, RECENT_MAX);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export default function BlogsPage() {
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [recentIds, setRecentIds] = useState(() => readRecentIds());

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

  const blogs = useMemo(() => {
    try {
      return [...(getDB().blogs || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    } catch {
      return [];
    }
  }, [tick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return blogs;
    return blogs.filter((b) => {
      const hay = [b.title, b.author, b.body, b.date].map((x) => String(x || "").toLowerCase()).join(" ");
      return hay.includes(q);
    });
  }, [blogs, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    if (!openId && pageItems[0]) setOpenId(pageItems[0].id);
  }, [pageItems, openId]);

  const open = blogs.find((b) => b.id === openId) || pageItems[0] || filtered[0];

  // Track recently viewed when open post changes
  useEffect(() => {
    if (!open?.id) return;
    pushRecentId(open.id);
    setRecentIds(readRecentIds());
  }, [open?.id]);

  const recentlyViewed = useMemo(() => {
    if (!open) return [];
    const byId = Object.fromEntries(blogs.map((b) => [String(b.id), b]));
    const fromHistory = recentIds
      .filter((id) => id !== String(open.id) && byId[id])
      .map((id) => byId[id]);
    if (fromHistory.length >= 3) return fromHistory.slice(0, 3);
    // Fill with other recent posts by date if history is short
    const need = 3 - fromHistory.length;
    const fill = blogs
      .filter((b) => b.id !== open.id && !fromHistory.some((x) => x.id === b.id))
      .slice(0, need);
    return [...fromHistory, ...fill].slice(0, 3);
  }, [blogs, recentIds, open]);

  const selectPost = (id) => {
    setOpenId(id);
    requestAnimationFrame(() => {
      const el = document.getElementById("blog-article");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <MarketingLayout>
      <section className="border-b border-line bg-white">
        <div className="container-app px-4 py-10 sm:py-14 lg:py-16">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate">Journal</p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            Notes on craft, process &amp; writing
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Practical guidance from the desk — briefs, citations, formatting, and delivery.
          </p>
          <div className="mt-6 max-w-md">
            <label className="sr-only" htmlFor="blog-search">Search posts</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" aria-hidden>
                ⌕
              </span>
              <input
                id="blog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles, authors, topics…"
                className="w-full rounded-full border border-line bg-slate-tint/40 py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition focus:border-blue focus:bg-white"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12 lg:py-14">
        <div className="container-app px-4 sm:px-5 md:px-6">
          {blogs.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white px-4 py-16 text-center text-sm text-slate">
              No posts yet. Check back soon.
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white px-4 py-16 text-center text-sm text-slate">
              No posts match “{query}”. Try another search.
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_320px]">
              {open && (
                <div className="min-w-0 space-y-10">
                  <article id="blog-article" className="scroll-mt-24">
                    {open.imageUrl && (
                      <img
                        src={open.imageUrl}
                        alt=""
                        className="mb-6 aspect-[16/9] w-full rounded-2xl object-cover"
                      />
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate">
                      <span className="font-medium text-ink-soft">{open.author}</span>
                      <span aria-hidden>·</span>
                      <time dateTime={open.date}>{open.date}</time>
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-3xl">
                      {open.title}
                    </h2>
                    <RichContent
                      content={open.body || ""}
                      className="mt-6 break-words text-[1.02rem] leading-[1.75] text-ink-soft"
                    />
                    <div className="mt-10 rounded-2xl border border-line bg-slate-tint/50 p-5 sm:p-6">
                      <h3 className="font-display text-base font-semibold text-ink">Ready to brief a writer?</h3>
                      <p className="mt-1 text-sm text-ink-soft">
                        Matched specialists, transparent pricing, tracked from assignment to delivery.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button to="/order" size="sm">Order now</Button>
                        <Button to="/pricing" variant="outline" size="sm">See pricing</Button>
                      </div>
                    </div>
                  </article>

                  {/* Recently viewed — 3 in a row */}
                  {recentlyViewed.length > 0 && (
                    <section className="border-t border-line pt-8">
                      <div className="mb-4 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-slate">
                            Continue reading
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                            Recently viewed
                          </h3>
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-3">
                        {recentlyViewed.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => selectPost(b.id)}
                            className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white text-left transition hover:border-blue/35 hover:shadow-sm"
                          >
                            {b.imageUrl ? (
                              <div className="aspect-[16/10] overflow-hidden bg-slate-tint">
                                <img
                                  src={b.imageUrl}
                                  alt=""
                                  className="h-full w-full object-cover transition duration-400 group-hover:scale-[1.03]"
                                />
                              </div>
                            ) : (
                              <div className="flex aspect-[16/10] items-center justify-center bg-slate-tint text-xs text-slate">
                                Post
                              </div>
                            )}
                            <div className="flex flex-1 flex-col p-3.5">
                              <div className="text-[0.65rem] text-slate">
                                {b.author} · {b.date}
                              </div>
                              <div className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-ink group-hover:text-blue-dark">
                                {b.title}
                              </div>
                              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                                {plainExcerpt(b.body, 80)}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}

              <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate">
                    Posts
                  </h3>
                  <span className="text-xs text-slate">
                    {filtered.length} result{filtered.length === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="space-y-2">
                  {pageItems.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => selectPost(b.id)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        open?.id === b.id
                          ? "border-blue bg-blue-tint/60 shadow-sm"
                          : "border-line bg-white hover:border-blue/35"
                      }`}
                    >
                      <div className="flex gap-3">
                        {b.imageUrl ? (
                          <img src={b.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-tint text-[0.65rem] text-slate">
                            Post
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="line-clamp-2 text-sm font-medium leading-snug text-ink">{b.title}</div>
                          <div className="mt-1 text-[0.7rem] text-slate">
                            {b.author} · {b.date}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[0.75rem] text-ink-soft">
                            {plainExcerpt(b.body, 90)}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 hover:border-blue"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-slate">
                      Page {safePage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 hover:border-blue"
                    >
                      Next
                    </button>
                  </div>
                )}
              </aside>
            </div>
          )}

          <p className="mt-12 text-center text-sm text-slate">
            Looking for example work?{" "}
            <Link to="/samples" className="font-medium text-blue hover:underline">
              View writing samples
            </Link>
          </p>
        </div>
      </section>
    </MarketingLayout>
  );
}
