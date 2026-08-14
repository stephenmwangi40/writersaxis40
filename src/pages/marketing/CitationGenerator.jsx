import { useCallback, useEffect, useMemo, useState, lazy, Suspense } from "react";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import {
  CITATION_TYPES,
  CITATION_STYLES,
  EMPTY_FORM,
  loadCitations,
  createCitation,
  updateCitation,
  deleteCitation,
  clearAllCitations,
  formatCitation,
  formatInTextCitation,
  assignReferenceNumbers,
  NUMERIC_STYLES,
  hoursLeft,
} from "../../lib/citations";

/** Lazy-load citation SVGs so they are not in the initial marketing bundle */
const CitationHeroSvg = lazy(() =>
  import("../../components/marketing/CitationIllustrations").then((m) => ({
    default: m.CitationHeroSvg,
  }))
);
const CitationBookSvg = lazy(() =>
  import("../../components/marketing/CitationIllustrations").then((m) => ({
    default: m.CitationBookSvg,
  }))
);
const CitationStylesSvg = lazy(() =>
  import("../../components/marketing/CitationIllustrations").then((m) => ({
    default: m.CitationStylesSvg,
  }))
);
const CitationPrivacySvg = lazy(() =>
  import("../../components/marketing/CitationIllustrations").then((m) => ({
    default: m.CitationPrivacySvg,
  }))
);
const CitationEmptySvg = lazy(() =>
  import("../../components/marketing/CitationIllustrations").then((m) => ({
    default: m.CitationEmptySvg,
  }))
);

function SvgFallback({ className = "h-10 w-10" }) {
  return (
    <div
      className={`citation-svg-fallback animate-pulse rounded-lg bg-slate-tint ${className}`}
      aria-hidden
    />
  );
}

function AuthorRows({ authors, onChange }) {
  const set = (i, key, val) => {
    const next = authors.map((a, idx) => (idx === i ? { ...a, [key]: val } : a));
    onChange(next);
  };
  const add = () => onChange([...authors, { first: "", last: "" }]);
  const remove = (i) => {
    if (authors.length <= 1) return;
    onChange(authors.filter((_, idx) => idx !== i));
  };
  return (
    <div className="space-y-2">
      {authors.map((a, i) => (
        <div key={i} className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            placeholder="Last name"
            value={a.last}
            onChange={(e) => set(i, "last", e.target.value)}
            className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue sm:flex-1"
          />
          <input
            placeholder="First / middle"
            value={a.first}
            onChange={(e) => set(i, "first", e.target.value)}
            className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue sm:flex-1"
          />
          <button
            type="button"
            onClick={() => remove(i)}
            className="shrink-0 rounded-lg border border-line px-3 py-2 text-xs text-slate hover:border-danger hover:text-danger sm:py-2.5"
            aria-label="Remove author"
          >
            Remove
          </button>
        </div>
      ))}
      <button type="button" onClick={add} className="text-sm font-medium text-blue hover:underline">
        + Add author
      </button>
    </div>
  );
}

export default function CitationGenerator() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editId, setEditId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [error, setError] = useState("");
  const [previewStyle, setPreviewStyle] = useState("apa");

  const refresh = useCallback(() => {
    setItems(loadCitations());
  }, []);

  useEffect(() => {
    document.title = "Citation Generator (APA, MLA, Chicago & more) — Writers Axis";
    refresh();
    const id = setInterval(refresh, 60_000);
    return () => clearInterval(id);
  }, [refresh]);

  const activeStyle = form.style || previewStyle || "apa";
  /** Auto numbers for IEEE / Vancouver / AMA across all saved items */
  const refNumbers = useMemo(() => assignReferenceNumbers(items), [items]);
  /** Preview number: existing edit target, or next number if saving a new numeric citation */
  const previewNumber = useMemo(() => {
    if (!NUMERIC_STYLES.has(activeStyle)) return undefined;
    if (editId && refNumbers.has(editId)) return refNumbers.get(editId);
    return (refNumbers.size || 0) + 1;
  }, [activeStyle, editId, refNumbers]);

  const preview = useMemo(
    () => formatCitation(form, activeStyle, { number: previewNumber }),
    [form, activeStyle, previewNumber]
  );
  const inTextPreview = useMemo(
    () => formatInTextCitation(form, activeStyle, { number: previewNumber }),
    [form, activeStyle, previewNumber]
  );

  const resetForm = () => {
    setForm({
      ...EMPTY_FORM,
      style: previewStyle,
      authors: [{ first: "", last: "" }],
    });
    setEditId(null);
    setError("");
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }
    const hasAuthor =
      (form.authors || []).some((a) => a.last?.trim() || a.first?.trim()) ||
      form.authorsText?.trim();
    if (!hasAuthor) {
      setError("Add at least one author (or organization name in Last name).");
      return;
    }
    const payload = { ...form, style: form.style || previewStyle };
    if (editId) {
      updateCitation(editId, payload);
    } else {
      createCitation(payload);
    }
    refresh();
    resetForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startEdit = (c) => {
    setEditId(c.id);
    setForm({
      ...EMPTY_FORM,
      ...c,
      style: c.style || "apa",
      authors: c.authors?.length ? c.authors : [{ first: "", last: "" }],
    });
    setPreviewStyle(c.style || "apa");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = (id) => {
    if (!window.confirm("Delete this citation? This cannot be undone.")) return;
    deleteCitation(id);
    if (editId === id) resetForm();
    refresh();
  };

  const onClearAll = () => {
    if (!window.confirm("Delete all saved citations on this device?")) return;
    clearAllCitations();
    resetForm();
    refresh();
  };

  const copyText = async (c, styleOverride, kind = "ref") => {
    const style = styleOverride || c.style || "apa";
    const number = NUMERIC_STYLES.has(style) ? refNumbers.get(c.id) : undefined;
    const { text } =
      kind === "intext"
        ? formatInTextCitation(c, style, { number })
        : formatCitation(c, style, { number });
    const key = c.id + style + (kind === "intext" ? "_in" : "");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt("Copy citation:", text);
    }
  };

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const onStyleChange = (id) => {
    setPreviewStyle(id);
    set("style", id);
  };

  return (
    <MarketingLayout>
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-blue-tint/60 to-white py-10 sm:py-14">
        <div className="container-app">
          <div className="citation-hero-grid">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue">
                Free tool · No account
              </p>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-4xl">
                Citation generator
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
                Build references and <strong className="text-ink">in-text citations</strong> for
                books, journals, and websites in{" "}
                <strong className="text-ink">10 academic styles</strong> — including Purdue OWL APA
                7th, MLA 9th, Chicago, Harvard, IEEE, and more. Copy and paste into your paper in
                seconds.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {["APA", "MLA", "Chicago", "Harvard", "IEEE"].map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-blue/20 bg-white px-3 py-1 text-xs font-semibold text-blue-dark shadow-sm"
                  >
                    {s}
                  </span>
                ))}
                <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-slate">
                  +5 more
                </span>
              </div>
            </div>
            <div className="hidden justify-end sm:flex lg:justify-center">
              <Suspense fallback={<SvgFallback className="h-44 w-full max-w-md" />}>
                <CitationHeroSvg className="h-44 w-full max-w-md lg:h-52" />
              </Suspense>
            </div>
          </div>

          <div className="citation-trust-grid">
            <div className="flex items-start gap-3 rounded-xl border border-line bg-white/90 p-3.5 shadow-sm">
              <Suspense fallback={<SvgFallback className="h-10 w-10 shrink-0" />}>
                <CitationStylesSvg className="h-10 w-10 shrink-0" />
              </Suspense>
              <div>
                <p className="text-sm font-semibold text-ink">10 citation styles</p>
                <p className="mt-0.5 text-xs text-slate">APA, MLA, Chicago, Harvard, IEEE & more</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-line bg-white/90 p-3.5 shadow-sm">
              <Suspense fallback={<SvgFallback className="h-10 w-10 shrink-0" />}>
                <CitationBookSvg className="h-10 w-10 shrink-0" />
              </Suspense>
              <div>
                <p className="text-sm font-semibold text-ink">Books · Journals · Web</p>
                <p className="mt-0.5 text-xs text-slate">Live preview as you type</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-line bg-white/90 p-3.5 shadow-sm">
              <Suspense fallback={<SvgFallback className="h-10 w-10 shrink-0" />}>
                <CitationPrivacySvg className="h-10 w-10 shrink-0" />
              </Suspense>
              <div>
                <p className="text-sm font-semibold text-ink">Private & temporary</p>
                <p className="mt-0.5 text-xs text-slate">Browser only · auto-clears in 24h</p>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <strong className="font-semibold">No login required.</strong> Citations stay in this
            browser only and are <strong>deleted automatically after 24 hours</strong>. Nothing is
            stored on our server. Copy what you need before they expire.
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-10" id="generator">
        <div className="container-app">
          <div className="citation-main-grid">
            <div>
              <form
                onSubmit={onSubmit}
                className="space-y-5 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {editId ? "Edit citation" : "New citation"}
                  </h2>
                  {editId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-sm text-slate hover:text-blue"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink">Citation style</label>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {CITATION_STYLES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onStyleChange(s.id)}
                        title={s.label}
                        className={`rounded-full border px-2.5 py-1 text-[0.75rem] font-medium transition sm:px-3 sm:text-sm ${
                          activeStyle === s.id
                            ? "border-blue bg-blue-tint text-blue-dark"
                            : "border-line text-slate hover:border-blue/40"
                        }`}
                      >
                        {s.short}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-slate">
                    {CITATION_STYLES.find((s) => s.id === activeStyle)?.label}
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink">Source type</label>
                  <div className="flex flex-wrap gap-2">
                    {CITATION_TYPES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => set("type", t.id)}
                        className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                          form.type === t.id
                            ? "border-blue bg-blue-tint text-blue-dark"
                            : "border-line text-slate hover:border-blue/40"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink">Authors</label>
                  <p className="mb-2 text-xs text-slate">
                    Enter last name and first name. For an organization, put the full name in Last
                    name.
                  </p>
                  <AuthorRows
                    authors={form.authors}
                    onChange={(authors) => set("authors", authors)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Year</label>
                    <input
                      value={form.year}
                      onChange={(e) => set("year", e.target.value)}
                      placeholder="2024"
                      className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                    />
                  </div>
                  {form.type === "website" && (
                    <>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium">Month</label>
                        <input
                          value={form.month}
                          onChange={(e) => set("month", e.target.value)}
                          placeholder="March"
                          className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium">Day</label>
                        <input
                          value={form.day}
                          onChange={(e) => set("day", e.target.value)}
                          placeholder="15"
                          className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    {form.type === "journal"
                      ? "Article title"
                      : form.type === "website"
                        ? "Page title"
                        : "Book title"}
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => set("title", e.target.value)}
                    className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                  />
                </div>

                {form.type === "book" && (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Publisher</label>
                    <input
                      value={form.publisher}
                      onChange={(e) => set("publisher", e.target.value)}
                      placeholder="Penguin Books"
                      className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                    />
                  </div>
                )}

                {form.type === "journal" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-sm font-medium">Journal name</label>
                      <input
                        value={form.journal}
                        onChange={(e) => set("journal", e.target.value)}
                        className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Volume</label>
                      <input
                        value={form.volume}
                        onChange={(e) => set("volume", e.target.value)}
                        className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Issue</label>
                      <input
                        value={form.issue}
                        onChange={(e) => set("issue", e.target.value)}
                        className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-sm font-medium">Pages</label>
                      <input
                        value={form.pages}
                        onChange={(e) => set("pages", e.target.value)}
                        placeholder="12–28"
                        className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                  </div>
                )}

                {form.type === "website" && (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Website / site name</label>
                    <input
                      value={form.siteName}
                      onChange={(e) => set("siteName", e.target.value)}
                      placeholder="Purdue OWL"
                      className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                    />
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {(form.type === "book" || form.type === "journal") && (
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">DOI</label>
                      <input
                        value={form.doi}
                        onChange={(e) => set("doi", e.target.value)}
                        placeholder="10.1000/xyz"
                        className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                      />
                    </div>
                  )}
                  <div className={form.type === "website" ? "sm:col-span-2" : ""}>
                    <label className="mb-1.5 block text-sm font-medium">URL</label>
                    <input
                      value={form.url}
                      onChange={(e) => set("url", e.target.value)}
                      placeholder="https://"
                      className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                    />
                  </div>
                </div>

                {error && <p className="text-sm text-danger">{error}</p>}

                <div className="rounded-xl border border-line bg-slate-tint/50 px-4 py-3 space-y-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate">
                      Reference list — {CITATION_STYLES.find((s) => s.id === activeStyle)?.label}
                    </p>
                    <p
                      className="mt-2 text-sm leading-relaxed text-ink"
                      style={{ textIndent: "-1.5em", paddingLeft: "1.5em" }}
                      dangerouslySetInnerHTML={{ __html: preview.html }}
                    />
                  </div>
                  <div className="border-t border-line pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate">
                      In-text citation
                    </p>
                    <p
                      className="mt-2 text-sm leading-relaxed text-ink font-medium"
                      dangerouslySetInnerHTML={{ __html: inTextPreview.html }}
                    />
                    <p className="mt-1 text-[0.7rem] text-slate">
                      {NUMERIC_STYLES.has(activeStyle)
                        ? "Numeric styles auto-number from your saved list (oldest = [1]). Numbers update when you add or delete citations."
                        : "Parenthetical in-text form for this style."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button type="submit" className="w-full sm:w-auto">
                    {editId ? "Update citation" : "Save citation"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={resetForm}
                  >
                    Clear form
                  </Button>
                </div>
              </form>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Saved ({items.length})
                </h2>
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="text-sm text-danger hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-slate">
                Auto-removed 24 hours after you save each one.
              </p>

              <div className="mt-4 space-y-3">
                {items.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-center">
                    <Suspense fallback={<SvgFallback className="mx-auto h-28 w-full max-w-[200px]" />}>
                      <CitationEmptySvg />
                    </Suspense>
                    <p className="mt-3 text-sm text-slate">
                      No citations yet. Choose a style, fill the form, and save.
                    </p>
                  </div>
                )}
                {items.map((c) => {
                  const styleId = c.style || "apa";
                  const num = NUMERIC_STYLES.has(styleId)
                    ? refNumbers.get(c.id)
                    : undefined;
                  const formatted = formatCitation(c, styleId, { number: num });
                  const inText = formatInTextCitation(c, styleId, { number: num });
                  const hrs = hoursLeft(c.createdAt);
                  const typeLabel =
                    CITATION_TYPES.find((t) => t.id === c.type)?.label || c.type;
                  const styleLabel =
                    CITATION_STYLES.find((s) => s.id === styleId)?.short || styleId;
                  return (
                    <article
                      key={c.id}
                      className="rounded-2xl border border-line bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-[0.7rem] text-slate">
                        <span className="rounded-full bg-blue-tint px-2 py-0.5 font-medium text-blue-dark">
                          {styleLabel}
                          {num != null ? ` · [${num}]` : ""}
                        </span>
                        <span className="rounded-full bg-slate-tint px-2 py-0.5 font-medium">
                          {typeLabel}
                        </span>
                        <span>~{hrs < 1 ? "<1" : hrs.toFixed(0)}h left</span>
                      </div>
                      <p className="mt-2 text-[0.65rem] font-semibold uppercase tracking-wide text-slate">
                        Reference
                      </p>
                      <p
                        className="mt-1 text-sm leading-relaxed text-ink"
                        style={{ textIndent: "-1.25em", paddingLeft: "1.25em" }}
                        dangerouslySetInnerHTML={{ __html: formatted.html }}
                      />
                      <p className="mt-3 text-[0.65rem] font-semibold uppercase tracking-wide text-slate">
                        In-text
                      </p>
                      <p
                        className="mt-1 text-sm font-medium leading-relaxed text-ink"
                        dangerouslySetInnerHTML={{ __html: inText.html }}
                      />
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => copyText(c)}
                          className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-blue hover:text-blue"
                        >
                          {copiedId === c.id + styleId ? "Copied" : "Copy reference"}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(c, styleId, "intext")}
                          className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-blue hover:text-blue"
                        >
                          {copiedId === c.id + styleId + "_in" ? "Copied" : "Copy in-text"}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(c)}
                          className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-blue hover:text-blue"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(c.id)}
                          className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-danger hover:border-danger"
                        >
                          Delete
                        </button>
                      </div>
                      <details className="mt-2">
                        <summary className="cursor-pointer text-[0.7rem] font-medium text-slate hover:text-blue">
                          View in another style
                        </summary>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {CITATION_STYLES.filter((s) => s.id !== styleId).map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => copyText(c, s.id)}
                              className="rounded-md border border-line px-2 py-1 text-[0.65rem] text-slate hover:border-blue hover:text-blue"
                              title={`Copy reference as ${s.label}`}
                            >
                              {copiedId === c.id + s.id ? "Copied" : s.short}
                            </button>
                          ))}
                        </div>
                      </details>
                    </article>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-line bg-white p-4 text-xs leading-relaxed text-slate">
                <strong className="text-ink">Supported styles &amp; format patterns</strong>
                <ul className="mt-2 space-y-1.5">
                  <li>
                    <strong className="text-ink">APA 7th</strong> — Author, A. A. (Year).{" "}
                    <em>Title</em>. Publisher. In-text: (Author, Year)
                  </li>
                  <li>
                    <strong className="text-ink">MLA 9th</strong> — Author. <em>Title</em>.
                    Publisher, Year. In-text: (Author page)
                  </li>
                  <li>
                    <strong className="text-ink">Chicago / Turabian</strong> — Author.{" "}
                    <em>Title</em>. Publisher, Year. In-text (author-date): (Author Year)
                  </li>
                  <li>
                    <strong className="text-ink">Harvard</strong> — Author, A.A. (Year){" "}
                    <em>Title</em>. Publisher. In-text: (Author, Year)
                  </li>
                  <li>
                    <strong className="text-ink">IEEE</strong> — [n] A. Author,{" "}
                    <em>Title</em>, Publisher, Year. In-text: [n] (auto-numbered)
                  </li>
                  <li>
                    <strong className="text-ink">Vancouver / AMA</strong> — Numeric list; in-text
                    [n] (auto-numbered from your saved set)
                  </li>
                  <li>
                    <strong className="text-ink">ACS / OSCOLA</strong> — Field-specific
                    conventions for chemistry and legal writing
                  </li>
                </ul>
                <p className="mt-2">
                  Patterns follow common academic guides (including Purdue OWL for APA/MLA).
                  Always confirm against your instructor or publisher guidelines.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
