import { useState } from "react";
import { Link } from "react-router-dom";
import {
  WORDS_PER_PAGE,
  priceFromWords,
  normalizePricing,
  getRateForLevel,
  DEFAULT_ACADEMIC_LEVELS,
} from "../../lib/db";
import { useApp } from "../../context/AppContext";

export default function PriceCalculator() {
  const { pricing } = useApp();
  const normalized = normalizePricing(pricing);
  const levels =
    normalized.academicLevels?.length > 0
      ? normalized.academicLevels
      : DEFAULT_ACADEMIC_LEVELS;
  const wpp =
    Number(normalized.wordsPerPage) > 0
      ? Number(normalized.wordsPerPage)
      : WORDS_PER_PAGE;
  const [levelId, setLevelId] = useState(
    levels.find((l) => l.id === "undergraduate")?.id || levels[0]?.id || "undergraduate"
  );
  const [words, setWords] = useState(1100);
  const rate = getRateForLevel(normalized, levelId);
  const price = priceFromWords(words, rate);
  const pages = Math.max(1, Math.round(words / wpp));

  return (
    <div className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <h3 className="font-display text-lg font-semibold text-ink">Estimate your project</h3>
      <p className="mt-1 text-sm text-slate">
        Rates vary by academic level · ~{wpp} words per page
      </p>
      <div className="mt-4">
        <label className="mb-1.5 block text-sm font-medium text-ink">Academic level</label>
        <select
          value={levelId}
          onChange={(e) => setLevelId(e.target.value)}
          className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
        >
          {levels.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-4">
        <label className="mb-1.5 block text-sm font-medium text-ink">Word count</label>
        <input
          type="number"
          min={50}
          step={50}
          value={words}
          onChange={(e) => setWords(Math.max(0, Number(e.target.value) || 0))}
          className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
        />
        <input
          type="range"
          min={100}
          max={10000}
          step={50}
          value={Math.min(10000, Math.max(100, words))}
          onChange={(e) => setWords(Number(e.target.value))}
          className="mt-3 w-full accent-[var(--color-blue)]"
        />
      </div>
      <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
        <div>
          <div className="text-xs text-slate">Estimated total</div>
          <div className="font-display text-2xl font-semibold text-ink">${price.toFixed(2)}</div>
          <div className="text-xs text-slate">
            ≈ {pages} page{pages === 1 ? "" : "s"}
          </div>
        </div>
        <Link
          to="/order"
          className="rounded-[10px] bg-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-dark"
        >
          Start project
        </Link>
      </div>
    </div>
  );
}
