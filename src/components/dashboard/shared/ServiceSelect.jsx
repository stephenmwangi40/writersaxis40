import { useEffect, useMemo, useRef, useState } from "react";
import { SERVICE_OPTIONS } from "../../../lib/services";

/**
 * Searchable subject dropdown — all subjects from every category, with live search.
 */
export default function ServiceSelect({ value = "", onChange, required = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  const selected = SERVICE_OPTIONS.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SERVICE_OPTIONS;
    const tokens = q.split(/\s+/).filter(Boolean);
    return SERVICE_OPTIONS.filter((o) => {
      const hay = `${o.subject} ${o.category} ${o.value}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const o of filtered) {
      if (!map.has(o.category)) map.set(o.category, []);
      map.get(o.category).push(o);
    }
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const pick = (o) => {
    onChange(o.value);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={rootRef} className="relative">
      {/* Closed: show selected subject; open: search box */}
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-between gap-2 rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-left text-sm outline-none focus:border-blue"
          aria-haspopup="listbox"
          aria-expanded={false}
        >
          <span className={`min-w-0 truncate ${selected ? "text-ink" : "text-slate"}`}>
            {selected ? (
              <>
                <span className="font-medium">{selected.subject}</span>
                <span className="text-slate"> · {selected.category}</span>
              </>
            ) : (
              "Search subjects…"
            )}
          </span>
          <span className="shrink-0 text-slate" aria-hidden>
            ▾
          </span>
        </button>
      ) : (
        <div className="rounded-[10px] border border-blue bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <span className="text-slate" aria-hidden>
              ⌕
            </span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search all subjects (SPSS, Nursing, Thesis, Calculus…)"
              className="min-w-0 flex-1 border-0 bg-transparent py-1.5 text-sm text-ink outline-none placeholder:text-slate"
              autoComplete="off"
            />
            <button
              type="button"
              className="shrink-0 text-xs font-semibold text-slate hover:text-ink"
              onClick={() => {
                setOpen(false);
                setQuery("");
              }}
            >
              Close
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-line bg-slate-tint/40 px-3 py-1.5 text-[0.7rem] text-slate">
            <span>
              {filtered.length} subject{filtered.length === 1 ? "" : "s"}
              {query.trim() ? " found" : " available"}
            </span>
            {!query.trim() && <span>Scroll to browse all</span>}
          </div>

          <div className="max-h-72 overflow-y-auto overscroll-contain py-1 sm:max-h-80" role="listbox">
            {grouped.length === 0 && (
              <p className="px-3 py-8 text-center text-sm text-slate">
                No subjects match “{query}”. Try another word.
              </p>
            )}
            {grouped.map(([category, items]) => (
              <div key={category}>
                <div className="sticky top-0 z-10 bg-slate-tint/95 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-wide text-slate backdrop-blur-sm">
                  {category}
                  <span className="ml-1 font-normal normal-case tracking-normal text-slate/80">
                    ({items.length})
                  </span>
                </div>
                {items.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    role="option"
                    aria-selected={o.value === value}
                    onClick={() => pick(o)}
                    className={`flex w-full items-start gap-2 px-3 py-2 text-left text-sm transition hover:bg-blue-tint/60 ${
                      o.value === value ? "bg-blue-tint font-medium text-blue-dark" : "text-ink"
                    }`}
                  >
                    <span className="min-w-0 flex-1 leading-snug">{o.subject}</span>
                    {o.value === value && (
                      <span className="shrink-0 text-xs text-blue" aria-hidden>
                        ✓
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {required && (
        <input
          tabIndex={-1}
          className="pointer-events-none absolute h-0 w-0 opacity-0"
          value={value}
          onChange={() => {}}
          required
        />
      )}
    </div>
  );
}
