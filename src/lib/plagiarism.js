/**
 * Free, client-only originality helper.
 * No login, no server — text never leaves the browser.
 *
 * Limits (local only):
 *  - Recommended ≤ ~10,000 words for smooth performance
 *  - Does NOT search the internet or academic databases
 *  - Detects: internal duplicates, stock academic phrases, low lexical diversity
 *
 * Flagged parts are highlighted in yellow in the UI.
 */

const STOCK_PHRASES = [
  "in today's world",
  "in this day and age",
  "it is important to note that",
  "it is worth noting that",
  "a wide range of",
  "plays a crucial role",
  "plays an important role",
  "in conclusion it can be said",
  "to sum up",
  "as a matter of fact",
  "needless to say",
  "at the end of the day",
  "in the modern era",
  "since the dawn of time",
  "throughout history",
  "in recent years",
  "a growing body of research",
  "research has shown that",
  "studies have shown that",
  "it goes without saying",
  "last but not least",
  "each and every",
  "due to the fact that",
  "in order to",
  "for all intents and purposes",
  "the fact of the matter is",
  "when all is said and done",
  "in light of the fact that",
  "it is widely believed that",
  "there is no doubt that",
  "one of the most important",
  "a key factor in",
  "has been the subject of",
  "this paper aims to",
  "the purpose of this essay",
  "this essay will discuss",
  "in the following paragraphs",
  "as previously mentioned",
  "as stated above",
  "taking everything into account",
  "from the above discussion",
  "it can be concluded that",
  "on the other hand",
  "on the one hand",
  "in a nutshell",
  "first and foremost",
  "with regard to",
  "in terms of",
  "a significant number of",
  "an increasing number of",
];

function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(s) {
  return normalize(s).split(" ").filter(Boolean);
}

/** Jaccard similarity on word sets */
function jaccard(a, b) {
  const A = new Set(tokenize(a));
  const B = new Set(tokenize(b));
  if (!A.size && !B.size) return 1;
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

/**
 * Split text into sentence-like spans with original offsets.
 * @returns {{ text: string, start: number, end: number }[]}
 */
function splitSentences(text) {
  const out = [];
  const re = /[^.!?]+[.!?]+|[^.!?]+$/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const raw = m[0];
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lead = raw.search(/\S/);
    const start = m.index + (lead >= 0 ? lead : 0);
    const end = start + trimmed.length;
    out.push({ text: trimmed, start, end });
  }
  return out;
}

/**
 * Analyze pasted text.
 * @param {string} text
 * @returns {{
 *   score: number,
 *   wordCount: number,
 *   sentenceCount: number,
 *   matches: Array<{ start: number, end: number, severity: 'high'|'medium'|'low', reason: string, label: string }>,
 *   summary: string
 * }}
 */
export function analyzePlagiarism(text) {
  const raw = String(text || "");
  const words = tokenize(raw);
  const wordCount = words.length;
  const sentences = splitSentences(raw);
  const matches = [];

  if (wordCount < 12) {
    return {
      score: 100,
      wordCount,
      sentenceCount: sentences.length,
      matches: [],
      summary:
        wordCount === 0
          ? "Paste your text above to check for repeated or common stock phrases."
          : "Add a bit more text (at least a few sentences) for a useful scan.",
    };
  }

  // 1) Stock academic phrases
  const lower = raw.toLowerCase();
  for (const phrase of STOCK_PHRASES) {
    let from = 0;
    while (from < lower.length) {
      const idx = lower.indexOf(phrase, from);
      if (idx === -1) break;
      // word-boundary-ish: avoid matching mid-word
      const before = idx === 0 || /[\s,.;:!?]/.test(lower[idx - 1]);
      const after =
        idx + phrase.length >= lower.length ||
        /[\s,.;:!?]/.test(lower[idx + phrase.length]);
      if (before && after) {
        matches.push({
          start: idx,
          end: idx + phrase.length,
          severity: "medium",
          reason: "common_phrase",
          label: "Common stock phrase",
        });
      }
      from = idx + phrase.length;
    }
  }

  // 2) Duplicate / near-duplicate sentences inside the document
  for (let i = 0; i < sentences.length; i++) {
    for (let j = i + 1; j < sentences.length; j++) {
      const a = sentences[i];
      const b = sentences[j];
      if (tokenize(a.text).length < 8 || tokenize(b.text).length < 8) continue;
      const sim = jaccard(a.text, b.text);
      if (sim >= 0.85) {
        matches.push({
          start: b.start,
          end: b.end,
          severity: "high",
          reason: "duplicate",
          label: "Near-duplicate sentence",
        });
        // also flag the first occurrence lightly
        matches.push({
          start: a.start,
          end: a.end,
          severity: "low",
          reason: "duplicate_source",
          label: "Repeated elsewhere",
        });
      } else if (sim >= 0.65) {
        matches.push({
          start: b.start,
          end: b.end,
          severity: "medium",
          reason: "similar",
          label: "Very similar to another sentence",
        });
      }
    }
  }

  // 3) Very long sentences that are mostly stop/generic words (low lexical diversity)
  for (const s of sentences) {
    const toks = tokenize(s.text);
    if (toks.length < 20) continue;
    const unique = new Set(toks);
    const diversity = unique.size / toks.length;
    if (diversity < 0.45) {
      matches.push({
        start: s.start,
        end: s.end,
        severity: "low",
        reason: "generic",
        label: "Low lexical diversity",
      });
    }
  }

  // Merge overlapping ranges (keep highest severity)
  const severityRank = { high: 3, medium: 2, low: 1 };
  matches.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged = [];
  for (const m of matches) {
    const last = merged[merged.length - 1];
    if (last && m.start < last.end) {
      last.end = Math.max(last.end, m.end);
      if (severityRank[m.severity] > severityRank[last.severity]) {
        last.severity = m.severity;
        last.reason = m.reason;
        last.label = m.label;
      }
    } else {
      merged.push({ ...m });
    }
  }

  // Score: start at 100, subtract by flagged coverage + severity
  let flaggedChars = 0;
  for (const m of merged) {
    const len = Math.max(0, m.end - m.start);
    const weight = m.severity === "high" ? 1.2 : m.severity === "medium" ? 0.8 : 0.4;
    flaggedChars += len * weight;
  }
  const coverage = raw.length ? flaggedChars / raw.length : 0;
  let score = Math.round(100 - Math.min(85, coverage * 120 + merged.length * 3));
  score = Math.max(5, Math.min(100, score));

  let summary;
  if (merged.length === 0) {
    summary =
      "No obvious stock phrases or internal duplicates found. Still review against your sources before submitting.";
  } else if (score >= 75) {
    summary = `A few segments look generic or repeated (${merged.length} highlight${merged.length === 1 ? "" : "s"}). Review the highlighted parts.`;
  } else if (score >= 50) {
    summary = `Several risky segments detected (${merged.length}). Rewrite highlighted stock phrases and duplicates.`;
  } else {
    summary = `Many repeated or stock phrases detected (${merged.length}). Substantial rewriting is recommended.`;
  }

  return {
    score,
    wordCount,
    sentenceCount: sentences.length,
    matches: merged,
    summary,
  };
}

/**
 * Build HTML with highlighted spans for matches.
 * Escapes all original text; only adds our <mark> wrappers.
 */
export function highlightMatches(text, matches) {
  const raw = String(text || "");
  if (!matches?.length) {
    return escapeHtml(raw);
  }
  const sorted = [...matches].sort((a, b) => a.start - b.start);
  let html = "";
  let cursor = 0;
  for (const m of sorted) {
    const start = Math.max(0, Math.min(raw.length, m.start));
    const end = Math.max(start, Math.min(raw.length, m.end));
    if (start > cursor) {
      html += escapeHtml(raw.slice(cursor, start));
    }
    /* All flagged plagiarism/risk segments use yellow highlight */
    const cls =
      m.severity === "high"
        ? "plag-mark plag-mark-high"
        : m.severity === "medium"
          ? "plag-mark plag-mark-medium"
          : "plag-mark plag-mark-low";
    html += `<mark class="${cls}" title="${escapeHtml(m.label || "")}">${escapeHtml(raw.slice(start, end))}</mark>`;
    cursor = end;
  }
  if (cursor < raw.length) {
    html += escapeHtml(raw.slice(cursor));
  }
  return html;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
