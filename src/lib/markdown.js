/**
 * Advanced markdown → safe HTML with syntax-highlighted code blocks.
 * Supports: headings, bold/italic/strike, lists, task lists, quotes,
 * tables, hr, links, images, fenced code, inline code, footnotes-lite.
 */

import { highlightCode } from "./highlight";

export function escapeHtml(s = "") {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function plainExcerpt(src = "", max = 160) {
  let t = String(src || "");
  t = t.replace(/```[\s\S]*?```/g, " ");
  t = t.replace(/`([^`]+)`/g, "$1");
  t = t.replace(/!\[[^\]]*\]\([^)]+\)/g, "");
  t = t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  t = t.replace(/^#{1,6}\s+/gm, "");
  t = t.replace(/(\*\*|__)(.*?)\1/g, "$2");
  t = t.replace(/(\*|_)(.*?)\1/g, "$2");
  t = t.replace(/~~(.*?)~~/g, "$1");
  t = t.replace(/^>\s?/gm, "");
  t = t.replace(/^[-*+]\s+(\[[ xX]\]\s+)?/gm, "");
  t = t.replace(/^\d+\.\s+/gm, "");
  t = t.replace(/\|/g, " ");
  t = t.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

function inline(s) {
  let h = escapeHtml(s);
  // images ![alt](url)
  h = h.replace(
    /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g,
    '<img src="$2" alt="$1" loading="lazy" class="md-img" />'
  );
  // links
  h = h.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );
  // strikethrough
  h = h.replace(/~~(.+?)~~/g, "<del>$1</del>");
  // bold
  h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  h = h.replace(/__(.+?)__/g, "<strong>$1</strong>");
  // italic
  h = h.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "<em>$1</em>");
  h = h.replace(/(?<!_)_(?!_)(.+?)(?<!_)_(?!_)/g, "<em>$1</em>");
  // inline code
  h = h.replace(/`([^`]+)`/g, "<code>$1</code>");
  return h;
}

function isTableRow(line) {
  return /^\s*\|.+\|\s*$/.test(line) || /^\s*\|?[\s:-]+\|[\s|:-]+\|?\s*$/.test(line);
}

function parseTable(lines, start) {
  const rows = [];
  let i = start;
  while (i < lines.length && lines[i].includes("|")) {
    rows.push(lines[i]);
    i++;
  }
  if (rows.length < 2) return null;

  const split = (row) =>
    row
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  const header = split(rows[0]);
  const sep = rows[1];
  if (!/^[\s|:-]+$/.test(sep.replace(/\|/g, "|"))) {
    // still accept common separator
    if (!sep.includes("-")) return null;
  }
  const body = rows.slice(2).map(split);
  let html = "<div class=\"md-table-wrap\"><table class=\"md-table\"><thead><tr>";
  header.forEach((c) => {
    html += `<th>${inline(c)}</th>`;
  });
  html += "</tr></thead><tbody>";
  body.forEach((row) => {
    html += "<tr>";
    header.forEach((_, idx) => {
      html += `<td>${inline(row[idx] || "")}</td>`;
    });
    html += "</tr>";
  });
  html += "</tbody></table></div>";
  return { html, end: i };
}

export function markdownToHtml(src = "") {
  if (!src) return "";

  const codeBlocks = [];
  let text = String(src).replace(/\r\n/g, "\n");
  text = text.replace(/```([\w-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const i = codeBlocks.length;
    codeBlocks.push({ lang: (lang || "").trim(), code: code.replace(/\n$/, "") });
    return `\n%%CODEBLOCK_${i}%%\n`;
  });

  const lines = text.split("\n");
  const out = [];
  let inUl = false;
  let inOl = false;
  let inQuote = false;
  let inTask = false;

  const closeLists = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      out.push("</ol>");
      inOl = false;
    }
    if (inTask) {
      out.push("</ul>");
      inTask = false;
    }
  };
  const closeQuote = () => {
    if (inQuote) {
      out.push("</blockquote>");
      inQuote = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    const codeMatch = trimmed.match(/^%%CODEBLOCK_(\d+)%%$/);
    if (codeMatch) {
      closeLists();
      closeQuote();
      const block = codeBlocks[Number(codeMatch[1])];
      const lang = block.lang || "";
      const highlighted = highlightCode(block.code, lang);
      const langAttr = lang ? ` data-lang="${escapeHtml(lang)}"` : "";
      out.push(
        `<pre class="md-code"${langAttr}><code class="language-${escapeHtml(lang || "text")}">${highlighted}</code></pre>`
      );
      continue;
    }

    if (!trimmed) {
      closeLists();
      closeQuote();
      continue;
    }

    // horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      closeLists();
      closeQuote();
      out.push("<hr class=\"md-hr\" />");
      continue;
    }

    // table
    if (trimmed.includes("|") && i + 1 < lines.length && /[-:]/.test(lines[i + 1])) {
      const table = parseTable(lines, i);
      if (table) {
        closeLists();
        closeQuote();
        out.push(table.html);
        i = table.end - 1;
        continue;
      }
    }

    // headings
    const hMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (hMatch) {
      closeLists();
      closeQuote();
      const level = Math.min(hMatch[1].length, 4);
      out.push(`<h${level}>${inline(hMatch[2])}</h${level}>`);
      continue;
    }

    // blockquote
    if (trimmed.startsWith(">")) {
      closeLists();
      if (!inQuote) {
        out.push("<blockquote>");
        inQuote = true;
      }
      out.push(`<p>${inline(trimmed.replace(/^>\s?/, ""))}</p>`);
      continue;
    }
    closeQuote();

    // task list
    const task = trimmed.match(/^[-*+]\s+\[([ xX])\]\s+(.+)$/);
    if (task) {
      if (inUl || inOl) {
        closeLists();
      }
      if (!inTask) {
        out.push('<ul class="md-tasks">');
        inTask = true;
      }
      const checked = task[1].toLowerCase() === "x";
      out.push(
        `<li class="md-task"><input type="checkbox" disabled ${checked ? "checked" : ""} /> <span>${inline(task[2])}</span></li>`
      );
      continue;
    }

    // unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      if (inOl || inTask) closeLists();
      if (!inUl) {
        out.push("<ul>");
        inUl = true;
      }
      out.push(`<li>${inline(trimmed.replace(/^[-*+]\s+/, ""))}</li>`);
      continue;
    }

    // ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      if (inUl || inTask) closeLists();
      if (!inOl) {
        out.push("<ol>");
        inOl = true;
      }
      out.push(`<li>${inline(trimmed.replace(/^\d+\.\s+/, ""))}</li>`);
      continue;
    }

    closeLists();
    out.push(`<p>${inline(trimmed)}</p>`);
  }

  closeLists();
  closeQuote();
  return out.join("\n");
}
