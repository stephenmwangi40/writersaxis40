import { useEffect, useMemo, useState, lazy, Suspense } from "react";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import { analyzePlagiarism, highlightMatches } from "../../lib/plagiarism";

const PlagHeroSvg = lazy(() =>
  import("../../components/marketing/PlagiarismIllustrations").then((m) => ({
    default: m.PlagHeroSvg,
  }))
);
const PlagPrivacySvg = lazy(() =>
  import("../../components/marketing/PlagiarismIllustrations").then((m) => ({
    default: m.PlagPrivacySvg,
  }))
);
const PlagScanSvg = lazy(() =>
  import("../../components/marketing/PlagiarismIllustrations").then((m) => ({
    default: m.PlagScanSvg,
  }))
);
const PlagScoreSvg = lazy(() =>
  import("../../components/marketing/PlagiarismIllustrations").then((m) => ({
    default: m.PlagScoreSvg,
  }))
);
const PlagEmptySvg = lazy(() =>
  import("../../components/marketing/PlagiarismIllustrations").then((m) => ({
    default: m.PlagEmptySvg,
  }))
);

function SvgFallback({ className = "h-10 w-10" }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-tint ${className}`}
      aria-hidden
    />
  );
}

function scoreColor(score) {
  if (score >= 80) return "text-success";
  if (score >= 55) return "text-amber-700";
  return "text-danger";
}

function scoreBarColor(score) {
  if (score >= 80) return "bg-success";
  if (score >= 55) return "bg-amber-500";
  return "bg-danger";
}

export default function PlagiarismChecker() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    document.title = "Free Plagiarism Checker — Writers Axis";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "Free plagiarism and originality checker. Paste your text — no login. Highlights repeated and stock phrases in your browser only."
      );
    }
  }, []);

  const result = useMemo(() => analyzePlagiarism(text), [text]);
  const highlightedHtml = useMemo(
    () => (scanned ? highlightMatches(text, result.matches) : ""),
    [scanned, text, result.matches]
  );

  const onScan = () => {
    setScanned(true);
  };

  const onClear = () => {
    setText("");
    setScanned(false);
    setCopied(false);
  };

  const onCopyReport = async () => {
    const lines = [
      `Originality score: ${result.score}/100`,
      `Words: ${result.wordCount} · Sentences: ${result.sentenceCount}`,
      `Highlights: ${result.matches.length}`,
      result.summary,
      "",
      "— Writers Axis free checker (browser-only, not a full web database scan) —",
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy report:", lines.join("\n"));
    }
  };

  return (
    <MarketingLayout>
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-blue-tint/60 to-white py-10 sm:py-14">
        <div className="container-app">
          <div className="plag-hero-grid">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue">
                Free tool · No account
              </p>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-4xl">
                Free plagiarism checker
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
                Paste your draft, hit scan, and see which parts look like{" "}
                <strong className="text-ink">stock phrases</strong> or{" "}
                <strong className="text-ink">repeated sentences</strong>. No login —
                everything runs in your browser and is never uploaded.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {["No login", "Private", "Instant", "Highlights"].map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-blue/20 bg-white px-3 py-1 text-xs font-semibold text-blue-dark shadow-sm"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="hidden justify-end sm:flex lg:justify-center">
              <Suspense fallback={<SvgFallback className="h-44 w-full max-w-md" />}>
                <PlagHeroSvg className="h-44 w-full max-w-md lg:h-52" />
              </Suspense>
            </div>
          </div>

          <div className="plag-trust-grid">
            <div className="flex items-start gap-3 rounded-xl border border-line bg-white/90 p-3.5 shadow-sm">
              <Suspense fallback={<SvgFallback className="h-10 w-10 shrink-0" />}>
                <PlagPrivacySvg className="h-10 w-10 shrink-0" />
              </Suspense>
              <div>
                <p className="text-sm font-semibold text-ink">100% private</p>
                <p className="mt-0.5 text-xs text-slate">Text stays on your device only</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-line bg-white/90 p-3.5 shadow-sm">
              <Suspense fallback={<SvgFallback className="h-10 w-10 shrink-0" />}>
                <PlagScanSvg className="h-10 w-10 shrink-0" />
              </Suspense>
              <div>
                <p className="text-sm font-semibold text-ink">Instant scan</p>
                <p className="mt-0.5 text-xs text-slate">Duplicates & stock phrases</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-line bg-white/90 p-3.5 shadow-sm">
              <Suspense fallback={<SvgFallback className="h-10 w-10 shrink-0" />}>
                <PlagScoreSvg className="h-10 w-10 shrink-0" />
              </Suspense>
              <div>
                <p className="text-sm font-semibold text-ink">Originality score</p>
                <p className="mt-0.5 text-xs text-slate">Clear highlights to revise</p>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <strong className="font-semibold">No login · local only.</strong> Your text never
            leaves this device. The checker flags internal duplicates and common academic stock
            phrases and highlights them in <strong>yellow</strong>. It does{" "}
            <strong>not</strong> search the internet or Turnitin-style databases. Best for drafts
            up to about <strong>10,000 words</strong>. For final submissions, also use your
            school’s official checker.
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-10" id="checker">
        <div className="container-app">
          <div className="plag-main-grid">
            {/* Input column */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Paste your text
                  </h2>
                  <span className="text-xs text-slate">
                    {result.wordCount} word{result.wordCount === 1 ? "" : "s"}
                  </span>
                </div>
                <textarea
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setScanned(false);
                  }}
                  placeholder="Paste or type your essay, report, or paragraph here…"
                  rows={12}
                  className="plag-textarea mt-3 w-full rounded-[12px] border border-line bg-slate-tint/30 px-3 py-3 text-sm leading-relaxed text-ink outline-none focus:border-blue focus:bg-white sm:px-4"
                />
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  <Button type="button" className="w-full sm:w-auto" onClick={onScan}>
                    Scan for issues
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={onClear}
                  >
                    Clear
                  </Button>
                </div>
              </div>

              {/* Legend */}
              <div className="rounded-xl border border-line bg-white p-4 text-xs text-slate">
                <p className="font-semibold text-ink">Yellow highlight legend</p>
                <p className="mt-1 text-[0.7rem] text-slate">
                  Flagged parts are always yellow. Stronger yellow = higher risk.
                </p>
                <ul className="mt-2 space-y-1.5">
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-3 w-6 rounded plag-mark-high" />
                    Strong yellow — near-duplicate sentences
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-3 w-6 rounded plag-mark-medium" />
                    Medium yellow — stock phrases / high similarity
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-3 w-6 rounded plag-mark-low" />
                    Light yellow — generic wording / first occurrence of a repeat
                  </li>
                </ul>
              </div>
            </div>

            {/* Results column */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-6">
                <h2 className="font-display text-lg font-semibold text-ink">Results</h2>

                {!scanned || !text.trim() ? (
                  <div className="mt-4 rounded-xl border border-dashed border-line bg-slate-tint/30 p-6 text-center">
                    <Suspense
                      fallback={<SvgFallback className="mx-auto h-28 w-full max-w-[200px]" />}
                    >
                      <PlagEmptySvg />
                    </Suspense>
                    <p className="mt-3 text-sm text-slate">
                      Paste text and click <strong className="text-ink">Scan for issues</strong>{" "}
                      to see highlights and your originality score.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate">
                          Originality score
                        </p>
                        <p
                          className={`mt-1 font-display text-4xl font-semibold tabular-nums ${scoreColor(result.score)}`}
                        >
                          {result.score}
                          <span className="text-lg text-slate">/100</span>
                        </p>
                      </div>
                      <div className="flex-1 sm:max-w-xs">
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-tint">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${scoreBarColor(result.score)}`}
                            style={{ width: `${result.score}%` }}
                          />
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate">
                          {result.summary}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate">
                      <span className="rounded-full bg-slate-tint px-2.5 py-1 font-medium">
                        {result.wordCount} words
                      </span>
                      <span className="rounded-full bg-slate-tint px-2.5 py-1 font-medium">
                        {result.sentenceCount} sentences
                      </span>
                      <span className="rounded-full bg-slate-tint px-2.5 py-1 font-medium">
                        {result.matches.length} highlight
                        {result.matches.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate">
                        Highlighted text
                      </p>
                      <div
                        className="plag-result mt-2 max-h-[28rem] overflow-y-auto rounded-xl border border-line bg-slate-tint/20 px-3 py-3 text-sm leading-relaxed text-ink sm:px-4"
                        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                      />
                    </div>

                    {result.matches.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate">
                          Issues found
                        </p>
                        <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto text-sm">
                          {result.matches.map((m, i) => (
                            <li
                              key={`${m.start}-${m.end}-${i}`}
                              className="flex items-start gap-2 rounded-lg border border-line bg-white px-3 py-2"
                            >
                              <span
                                className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase ${
                                  m.severity === "high"
                                    ? "plag-mark-high"
                                    : m.severity === "medium"
                                      ? "plag-mark-medium"
                                      : "plag-mark-low"
                                }`}
                              >
                                {m.severity}
                              </span>
                              <span className="text-ink-soft">
                                <span className="font-medium text-ink">{m.label}</span>
                                {": "}
                                <span className="italic">
                                  “{text.slice(m.start, m.end).slice(0, 80)}
                                  {m.end - m.start > 80 ? "…" : ""}”
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-4">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full sm:w-auto"
                        onClick={onCopyReport}
                      >
                        {copied ? "Copied" : "Copy score summary"}
                      </Button>
                    </div>
                  </>
                )}
              </div>

              <div className="rounded-xl border border-line bg-white p-4 text-xs leading-relaxed text-slate">
                <strong className="text-ink">Limits of this free local checker</strong>
                <ul className="mt-2 list-inside list-disc space-y-0.5">
                  <li>
                    <strong className="text-ink">What it does:</strong> finds repeated sentences
                    inside your draft and common stock academic phrases, then highlights them in
                    yellow
                  </li>
                  <li>
                    <strong className="text-ink">What it does not do:</strong> search Google,
                    journals, or Turnitin-style databases — so it cannot prove text is unique on
                    the web
                  </li>
                  <li>
                    <strong className="text-ink">Size:</strong> works best up to about 10,000
                    words; very long pastes may feel slower because everything runs on your device
                  </li>
                  <li>
                    <strong className="text-ink">Privacy:</strong> no login and no upload — text
                    stays in this browser tab only
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
