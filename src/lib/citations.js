/**
 * Client-only citation store + multi-style formatters.
 * Styles follow common student/academic guides (Purdue OWL where applicable).
 * No backend — localStorage only. Entries expire after 24 hours.
 */

const STORAGE_KEY = "wa_citations_v1";
const TTL_MS = 24 * 60 * 60 * 1000;

export const CITATION_TYPES = [
  { id: "book", label: "Book" },
  { id: "journal", label: "Journal article" },
  { id: "website", label: "Website" },
];

/** All supported styles */
export const CITATION_STYLES = [
  { id: "apa", label: "APA 7th Edition", short: "APA" },
  { id: "mla", label: "MLA 9th Edition", short: "MLA" },
  { id: "chicago", label: "Chicago Style", short: "Chicago" },
  { id: "harvard", label: "Harvard Referencing", short: "Harvard" },
  { id: "ieee", label: "IEEE Style", short: "IEEE" },
  { id: "vancouver", label: "Vancouver Style", short: "Vancouver" },
  { id: "ama", label: "AMA Style", short: "AMA" },
  { id: "acs", label: "ACS Style", short: "ACS" },
  { id: "turabian", label: "Turabian Style", short: "Turabian" },
  { id: "oscola", label: "OSCOLA Style", short: "OSCOLA" },
];

function now() {
  return Date.now();
}

function safeParse(raw) {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function loadCitations() {
  if (typeof window === "undefined") return [];
  const list = safeParse(localStorage.getItem(STORAGE_KEY) || "[]");
  const cutoff = now() - TTL_MS;
  const kept = list.filter((c) => c && c.createdAt && c.createdAt > cutoff);
  if (kept.length !== list.length) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
  }
  return kept.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function saveAll(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function createCitation(entry) {
  const list = loadCitations();
  const item = {
    ...entry,
    id: "cit_" + now() + "_" + Math.random().toString(36).slice(2, 8),
    createdAt: now(),
  };
  list.unshift(item);
  saveAll(list);
  return item;
}

export function updateCitation(id, patch) {
  const list = loadCitations();
  const next = list.map((c) =>
    c.id === id ? { ...c, ...patch, id: c.id, createdAt: c.createdAt } : c
  );
  saveAll(next);
  return next.find((c) => c.id === id) || null;
}

export function deleteCitation(id) {
  const list = loadCitations().filter((c) => c.id !== id);
  saveAll(list);
  return list;
}

export function clearAllCitations() {
  localStorage.removeItem(STORAGE_KEY);
  return [];
}

export function hoursLeft(createdAt) {
  if (!createdAt) return 0;
  const left = createdAt + TTL_MS - now();
  return Math.max(0, left / 3600000);
}

function clean(s) {
  return String(s || "").trim();
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function italic(html) {
  return `<em>${html}</em>`;
}

function yearPart(year) {
  return clean(year) || "n.d.";
}

/** Parse authors array or free text into structured list */
function authorList(entry) {
  const fromFields = (entry.authors || [])
    .map((a) => ({
      first: clean(a.first),
      last: clean(a.last),
    }))
    .filter((a) => a.first || a.last);
  if (fromFields.length) return fromFields;
  const free = clean(entry.authorsText);
  if (free) return [{ first: "", last: free }];
  return [];
}

function firstInitial(first) {
  const parts = clean(first).split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  return parts.map((p) => p.charAt(0).toUpperCase() + ".").join(" ");
}

/** APA / Harvard-like: Last, F. M. */
function apaAuthor(a) {
  if (!a.last && a.first) return a.first;
  if (!a.first) return a.last;
  return `${a.last}, ${firstInitial(a.first)}`;
}

function joinApaAuthors(list) {
  if (!list.length) return "n.d.";
  const names = list.map(apaAuthor);
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]}, & ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`;
}

/** MLA: Last, First Middle */
function mlaAuthor(a, inverted = true) {
  if (!a.last && a.first) return a.first;
  if (!a.first) return a.last;
  if (inverted) return `${a.last}, ${a.first}`;
  return `${a.first} ${a.last}`;
}

function joinMlaAuthors(list) {
  if (!list.length) return "";
  if (list.length === 1) return mlaAuthor(list[0], true);
  if (list.length === 2)
    return `${mlaAuthor(list[0], true)}, and ${mlaAuthor(list[1], false)}`;
  return `${mlaAuthor(list[0], true)}, et al.`;
}

/** Chicago notes/biblio author: Last, First */
function chicagoAuthor(a, inverted = true) {
  return mlaAuthor(a, inverted);
}

function joinChicagoAuthors(list) {
  if (!list.length) return "";
  if (list.length === 1) return chicagoAuthor(list[0], true);
  if (list.length === 2)
    return `${chicagoAuthor(list[0], true)}, and ${chicagoAuthor(list[1], false)}`;
  if (list.length === 3)
    return `${chicagoAuthor(list[0], true)}, ${chicagoAuthor(list[1], false)}, and ${chicagoAuthor(list[2], false)}`;
  return `${chicagoAuthor(list[0], true)}, et al.`;
}

/** IEEE / Vancouver / AMA numeric styles often use: A. A. Last */
function ieeeAuthor(a) {
  if (!a.last && a.first) return a.first;
  if (!a.first) return a.last;
  const ini = firstInitial(a.first);
  return ini ? `${ini} ${a.last}` : a.last;
}

function joinIeeeAuthors(list) {
  if (!list.length) return "";
  const names = list.map(ieeeAuthor);
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  if (names.length <= 6) return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
  return `${names.slice(0, 3).join(", ")}, et al.`;
}

function joinVancouverAuthors(list) {
  if (!list.length) return "";
  // Last FM, Last FM
  const names = list.map((a) => {
    if (!a.last && a.first) return a.first;
    const ini = clean(a.first)
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase())
      .join("");
    return ini ? `${a.last} ${ini}` : a.last;
  });
  if (names.length <= 6) return names.join(", ");
  return `${names.slice(0, 6).join(", ")}, et al.`;
}

function doiUrl(doi) {
  const d = clean(doi);
  if (!d) return "";
  if (d.startsWith("http")) return d;
  return `https://doi.org/${d.replace(/^doi:/i, "")}`;
}

function pair(text, html) {
  return { text: text.trim(), html };
}

function formatApa(entry) {
  const type = entry.type || "book";
  const authors = joinApaAuthors(authorList(entry));
  const year = yearPart(entry.year);
  const title = clean(entry.title) || "Untitled";

  if (type === "book") {
    const publisher = clean(entry.publisher);
    const doi = doiUrl(entry.doi);
    const url = clean(entry.url);
    let text = `${authors} (${year}). ${title}.`;
    let html = `${escapeHtml(authors)} (${escapeHtml(year)}). ${italic(escapeHtml(title))}.`;
    if (publisher) {
      text += ` ${publisher}.`;
      html += ` ${escapeHtml(publisher)}.`;
    }
    const link = doi || url;
    if (link) {
      text += ` ${link}`;
      html += ` <a href="${escapeHtml(link)}" target="_blank" rel="noreferrer">${escapeHtml(link)}</a>`;
    }
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const issue = clean(entry.issue);
    const pages = clean(entry.pages);
    const doi = doiUrl(entry.doi);
    const url = clean(entry.url);
    let text = `${authors} (${year}). ${title}.`;
    let html = `${escapeHtml(authors)} (${escapeHtml(year)}). ${escapeHtml(title)}.`;
    if (journal) {
      text += ` ${journal}`;
      html += ` ${italic(escapeHtml(journal))}`;
    }
    if (volume) {
      text += `, ${volume}`;
      html += `, ${italic(escapeHtml(volume))}`;
      if (issue) {
        text += `(${issue})`;
        html += `(${escapeHtml(issue)})`;
      }
    } else if (issue) {
      text += ` (${issue})`;
      html += ` (${escapeHtml(issue)})`;
    }
    if (pages) {
      text += `, ${pages}`;
      html += `, ${escapeHtml(pages)}`;
    }
    text += ".";
    html += ".";
    const link = doi || url;
    if (link) {
      text += ` ${link}`;
      html += ` <a href="${escapeHtml(link)}" target="_blank" rel="noreferrer">${escapeHtml(link)}</a>`;
    }
    return pair(text, html);
  }

  // website
  const month = clean(entry.month);
  const day = clean(entry.day);
  let dateStr = year;
  if (year !== "n.d." && (month || day)) {
    dateStr = month ? `${year}, ${month}${day ? ` ${day}` : ""}` : year;
  }
  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  let text = `${authors} (${dateStr}). ${title}.`;
  let html = `${escapeHtml(authors)} (${escapeHtml(dateStr)}). ${italic(escapeHtml(title))}.`;
  if (siteName) {
    text += ` ${siteName}.`;
    html += ` ${escapeHtml(siteName)}.`;
  }
  if (url) {
    text += ` ${url}`;
    html += ` <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`;
  }
  return pair(text, html);
}

function formatMla(entry) {
  const type = entry.type || "book";
  const authors = joinMlaAuthors(authorList(entry));
  const title = clean(entry.title) || "Untitled";
  const year = clean(entry.year);

  if (type === "book") {
    const publisher = clean(entry.publisher);
    let text = authors ? `${authors}. ` : "";
    text += `${title}.`;
    let html = authors ? `${escapeHtml(authors)}. ` : "";
    html += `${italic(escapeHtml(title))}.`;
    if (publisher) {
      text += ` ${publisher},`;
      html += ` ${escapeHtml(publisher)},`;
    }
    if (year) {
      text += ` ${year}.`;
      html += ` ${escapeHtml(year)}.`;
    } else {
      text += ".";
      html += ".";
    }
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const issue = clean(entry.issue);
    const pages = clean(entry.pages);
    const url = clean(entry.url) || doiUrl(entry.doi);
    let text = authors ? `${authors}. ` : "";
    text += `"${title}."`;
    let html = authors ? `${escapeHtml(authors)}. ` : "";
    html += `&ldquo;${escapeHtml(title)}.&rdquo;`;
    if (journal) {
      text += ` ${journal}`;
      html += ` ${italic(escapeHtml(journal))}`;
    }
    if (volume) {
      text += `, vol. ${volume}`;
      html += `, vol. ${escapeHtml(volume)}`;
    }
    if (issue) {
      text += `, no. ${issue}`;
      html += `, no. ${escapeHtml(issue)}`;
    }
    if (year) {
      text += `, ${year}`;
      html += `, ${escapeHtml(year)}`;
    }
    if (pages) {
      text += `, pp. ${pages}`;
      html += `, pp. ${escapeHtml(pages)}`;
    }
    text += ".";
    html += ".";
    if (url) {
      text += ` ${url}.`;
      html += ` <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>.`;
    }
    return pair(text, html);
  }

  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  const month = clean(entry.month);
  const day = clean(entry.day);
  let text = authors ? `${authors}. ` : "";
  text += `"${title}."`;
  let html = authors ? `${escapeHtml(authors)}. ` : "";
  html += `&ldquo;${escapeHtml(title)}.&rdquo;`;
  if (siteName) {
    text += ` ${siteName},`;
    html += ` ${italic(escapeHtml(siteName))},`;
  }
  if (day || month || year) {
    const d = [day, month, year].filter(Boolean).join(" ");
    text += ` ${d},`;
    html += ` ${escapeHtml(d)},`;
  }
  if (url) {
    text += ` ${url}.`;
    html += ` <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>.`;
  } else {
    text += ".";
    html += ".";
  }
  return pair(text, html);
}

function formatChicago(entry) {
  // Bibliography form (similar to Turabian bibliography)
  const type = entry.type || "book";
  const authors = joinChicagoAuthors(authorList(entry));
  const title = clean(entry.title) || "Untitled";
  const year = clean(entry.year);

  if (type === "book") {
    const publisher = clean(entry.publisher);
    let text = authors ? `${authors}. ` : "";
    text += `${title}.`;
    let html = authors ? `${escapeHtml(authors)}. ` : "";
    html += `${italic(escapeHtml(title))}.`;
    if (publisher || year) {
      text += ` ${[publisher, year].filter(Boolean).join(", ")}.`;
      html += ` ${escapeHtml([publisher, year].filter(Boolean).join(", "))}.`;
    }
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const issue = clean(entry.issue);
    const pages = clean(entry.pages);
    const doi = doiUrl(entry.doi);
    let text = authors ? `${authors}. ` : "";
    text += `"${title}."`;
    let html = authors ? `${escapeHtml(authors)}. ` : "";
    html += `&ldquo;${escapeHtml(title)}.&rdquo;`;
    if (journal) {
      text += ` ${journal}`;
      html += ` ${italic(escapeHtml(journal))}`;
    }
    if (volume) {
      text += ` ${volume}`;
      html += ` ${escapeHtml(volume)}`;
      if (issue) {
        text += `, no. ${issue}`;
        html += `, no. ${escapeHtml(issue)}`;
      }
    }
    if (year) {
      text += ` (${year})`;
      html += ` (${escapeHtml(year)})`;
    }
    if (pages) {
      text += `: ${pages}`;
      html += `: ${escapeHtml(pages)}`;
    }
    text += ".";
    html += ".";
    if (doi) {
      text += ` ${doi}.`;
      html += ` <a href="${escapeHtml(doi)}" target="_blank" rel="noreferrer">${escapeHtml(doi)}</a>.`;
    }
    return pair(text, html);
  }

  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  const month = clean(entry.month);
  const day = clean(entry.day);
  let text = authors ? `${authors}. ` : "";
  text += `"${title}."`;
  let html = authors ? `${escapeHtml(authors)}. ` : "";
  html += `&ldquo;${escapeHtml(title)}.&rdquo;`;
  if (siteName) {
    text += ` ${siteName}.`;
    html += ` ${escapeHtml(siteName)}.`;
  }
  if (month || day || year) {
    const d = [month, day, year].filter(Boolean).join(" ");
    text += ` ${d}.`;
    html += ` ${escapeHtml(d)}.`;
  }
  if (url) {
    text += ` ${url}.`;
    html += ` <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>.`;
  }
  return pair(text, html);
}

function formatHarvard(entry) {
  // Author, A.A. (Year) Title. Place: Publisher.  /  Author (Year) 'Title', Journal, vol(iss), pp.
  const type = entry.type || "book";
  const authors = joinApaAuthors(authorList(entry));
  const year = yearPart(entry.year);
  const title = clean(entry.title) || "Untitled";

  if (type === "book") {
    const publisher = clean(entry.publisher);
    let text = `${authors} (${year}) ${title}.`;
    let html = `${escapeHtml(authors)} (${escapeHtml(year)}) ${italic(escapeHtml(title))}.`;
    if (publisher) {
      text += ` ${publisher}.`;
      html += ` ${escapeHtml(publisher)}.`;
    }
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const issue = clean(entry.issue);
    const pages = clean(entry.pages);
    let text = `${authors} (${year}) '${title}'`;
    let html = `${escapeHtml(authors)} (${escapeHtml(year)}) '${escapeHtml(title)}'`;
    if (journal) {
      text += `, ${journal}`;
      html += `, ${italic(escapeHtml(journal))}`;
    }
    if (volume) {
      text += `, ${volume}`;
      html += `, ${escapeHtml(volume)}`;
      if (issue) {
        text += `(${issue})`;
        html += `(${escapeHtml(issue)})`;
      }
    }
    if (pages) {
      text += `, pp. ${pages}`;
      html += `, pp. ${escapeHtml(pages)}`;
    }
    text += ".";
    html += ".";
    return pair(text, html);
  }

  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  const month = clean(entry.month);
  const day = clean(entry.day);
  let text = `${authors} (${year}) ${title}.`;
  let html = `${escapeHtml(authors)} (${escapeHtml(year)}) ${italic(escapeHtml(title))}.`;
  if (siteName) {
    text += ` ${siteName}.`;
    html += ` ${escapeHtml(siteName)}.`;
  }
  if (url) {
    const accessed = [day, month, year !== "n.d." ? year : ""].filter(Boolean).join(" ");
    text += ` Available at: ${url}`;
    html += ` Available at: <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`;
    if (accessed) {
      text += ` (Accessed: ${accessed})`;
      html += ` (Accessed: ${escapeHtml(accessed)})`;
    }
    text += ".";
    html += ".";
  }
  return pair(text, html);
}

function formatIeee(entry) {
  const type = entry.type || "book";
  const authors = joinIeeeAuthors(authorList(entry));
  const title = clean(entry.title) || "Untitled";
  const year = clean(entry.year);

  if (type === "book") {
    const publisher = clean(entry.publisher);
    let text = authors ? `${authors}, ` : "";
    text += `${title}`;
    let html = authors ? `${escapeHtml(authors)}, ` : "";
    html += `${italic(escapeHtml(title))}`;
    if (publisher) {
      text += `. ${publisher}`;
      html += `. ${escapeHtml(publisher)}`;
    }
    if (year) {
      text += `, ${year}.`;
      html += `, ${escapeHtml(year)}.`;
    } else {
      text += ".";
      html += ".";
    }
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const issue = clean(entry.issue);
    const pages = clean(entry.pages);
    let text = authors ? `${authors}, ` : "";
    text += `"${title},"`;
    let html = authors ? `${escapeHtml(authors)}, ` : "";
    html += `&ldquo;${escapeHtml(title)},&rdquo;`;
    if (journal) {
      text += ` ${journal}`;
      html += ` ${italic(escapeHtml(journal))}`;
    }
    if (volume) {
      text += `, vol. ${volume}`;
      html += `, vol. ${escapeHtml(volume)}`;
    }
    if (issue) {
      text += `, no. ${issue}`;
      html += `, no. ${escapeHtml(issue)}`;
    }
    if (pages) {
      text += `, pp. ${pages}`;
      html += `, pp. ${escapeHtml(pages)}`;
    }
    if (year) {
      text += `, ${year}.`;
      html += `, ${escapeHtml(year)}.`;
    } else {
      text += ".";
      html += ".";
    }
    return pair(text, html);
  }

  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  let text = authors ? `${authors}, ` : "";
  text += `"${title},"`;
  let html = authors ? `${escapeHtml(authors)}, ` : "";
  html += `&ldquo;${escapeHtml(title)},&rdquo;`;
  if (siteName) {
    text += ` ${siteName}`;
    html += ` ${escapeHtml(siteName)}`;
  }
  if (year) {
    text += `, ${year}.`;
    html += `, ${escapeHtml(year)}.`;
  } else {
    text += ".";
    html += ".";
  }
  if (url) {
    text += ` [Online]. Available: ${url}`;
    html += ` [Online]. Available: <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`;
  }
  return pair(text, html);
}

function formatVancouver(entry) {
  const type = entry.type || "book";
  const authors = joinVancouverAuthors(authorList(entry));
  const title = clean(entry.title) || "Untitled";
  const year = clean(entry.year);

  if (type === "book") {
    const publisher = clean(entry.publisher);
    let text = authors ? `${authors}. ` : "";
    text += `${title}.`;
    let html = authors ? `${escapeHtml(authors)}. ` : "";
    html += `${escapeHtml(title)}.`;
    if (publisher || year) {
      text += ` ${publisher ? publisher + "; " : ""}${year || ""}.`;
      html += ` ${escapeHtml(publisher ? publisher + "; " : "")}${escapeHtml(year || "")}.`;
    }
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const issue = clean(entry.issue);
    const pages = clean(entry.pages);
    let text = authors ? `${authors}. ` : "";
    text += `${title}.`;
    let html = authors ? `${escapeHtml(authors)}. ` : "";
    html += `${escapeHtml(title)}.`;
    if (journal) {
      text += ` ${journal}.`;
      html += ` ${escapeHtml(journal)}.`;
    }
    if (year) {
      text += ` ${year}`;
      html += ` ${escapeHtml(year)}`;
    }
    if (volume) {
      text += `;${volume}`;
      html += `;${escapeHtml(volume)}`;
      if (issue) {
        text += `(${issue})`;
        html += `(${escapeHtml(issue)})`;
      }
    }
    if (pages) {
      text += `:${pages}`;
      html += `:${escapeHtml(pages)}`;
    }
    text += ".";
    html += ".";
    return pair(text, html);
  }

  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  let text = authors ? `${authors}. ` : "";
  text += `${title}.`;
  let html = authors ? `${escapeHtml(authors)}. ` : "";
  html += `${escapeHtml(title)}.`;
  if (siteName) {
    text += ` ${siteName}.`;
    html += ` ${escapeHtml(siteName)}.`;
  }
  if (year) {
    text += ` ${year}.`;
    html += ` ${escapeHtml(year)}.`;
  }
  if (url) {
    text += ` Available from: ${url}`;
    html += ` Available from: <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`;
  }
  return pair(text, html);
}

function formatAma(entry) {
  // Similar to Vancouver with slight differences
  const type = entry.type || "book";
  const authors = joinVancouverAuthors(authorList(entry));
  const title = clean(entry.title) || "Untitled";
  const year = clean(entry.year);

  if (type === "book") {
    const publisher = clean(entry.publisher);
    let text = authors ? `${authors}. ` : "";
    text += `${title}.`;
    let html = authors ? `${escapeHtml(authors)}. ` : "";
    html += `${italic(escapeHtml(title))}.`;
    if (publisher) {
      text += ` ${publisher}`;
      html += ` ${escapeHtml(publisher)}`;
    }
    if (year) {
      text += `; ${year}.`;
      html += `; ${escapeHtml(year)}.`;
    } else {
      text += ".";
      html += ".";
    }
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const issue = clean(entry.issue);
    const pages = clean(entry.pages);
    const doi = doiUrl(entry.doi);
    let text = authors ? `${authors}. ` : "";
    text += `${title}.`;
    let html = authors ? `${escapeHtml(authors)}. ` : "";
    html += `${escapeHtml(title)}.`;
    if (journal) {
      text += ` ${journal}.`;
      html += ` ${italic(escapeHtml(journal))}.`;
    }
    if (year) {
      text += ` ${year}`;
      html += ` ${escapeHtml(year)}`;
    }
    if (volume) {
      text += `;${volume}`;
      html += `;${escapeHtml(volume)}`;
      if (issue) {
        text += `(${issue})`;
        html += `(${escapeHtml(issue)})`;
      }
    }
    if (pages) {
      text += `:${pages}`;
      html += `:${escapeHtml(pages)}`;
    }
    text += ".";
    html += ".";
    if (doi) {
      text += ` ${doi}`;
      html += ` <a href="${escapeHtml(doi)}" target="_blank" rel="noreferrer">${escapeHtml(doi)}</a>`;
    }
    return pair(text, html);
  }

  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  let text = authors ? `${authors}. ` : "";
  text += `${title}.`;
  let html = authors ? `${escapeHtml(authors)}. ` : "";
  html += `${escapeHtml(title)}.`;
  if (siteName) {
    text += ` ${siteName}.`;
    html += ` ${escapeHtml(siteName)}.`;
  }
  if (year) {
    text += ` Published ${year}.`;
    html += ` Published ${escapeHtml(year)}.`;
  }
  if (url) {
    text += ` ${url}`;
    html += ` <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`;
  }
  return pair(text, html);
}

function formatAcs(entry) {
  // ACS: Author, A. A. Title. Journal  Year, Volume, Pages.
  const type = entry.type || "book";
  const list = authorList(entry);
  const authors = list.length
    ? list
        .map((a) => {
          if (!a.last && a.first) return a.first;
          const ini = firstInitial(a.first);
          return ini ? `${a.last}, ${ini}` : a.last;
        })
        .join("; ")
    : "";
  const title = clean(entry.title) || "Untitled";
  const year = clean(entry.year);

  if (type === "book") {
    const publisher = clean(entry.publisher);
    let text = authors ? `${authors} ` : "";
    text += `${title}`;
    let html = authors ? `${escapeHtml(authors)} ` : "";
    html += `${italic(escapeHtml(title))}`;
    if (publisher) {
      text += `; ${publisher}`;
      html += `; ${escapeHtml(publisher)}`;
    }
    if (year) {
      text += `: ${year}.`;
      html += `: ${escapeHtml(year)}.`;
    } else {
      text += ".";
      html += ".";
    }
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const pages = clean(entry.pages);
    let text = authors ? `${authors} ` : "";
    text += `${title}.`;
    let html = authors ? `${escapeHtml(authors)} ` : "";
    html += `${escapeHtml(title)}.`;
    if (journal) {
      text += ` ${journal}`;
      html += ` ${italic(escapeHtml(journal))}`;
    }
    if (year) {
      text += ` ${year}`;
      html += ` ${escapeHtml(year)}`;
    }
    if (volume) {
      text += `, ${volume}`;
      html += `, ${italic(escapeHtml(volume))}`;
    }
    if (pages) {
      text += `, ${pages}`;
      html += `, ${escapeHtml(pages)}`;
    }
    text += ".";
    html += ".";
    return pair(text, html);
  }

  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  let text = authors ? `${authors} ` : "";
  text += `${title}.`;
  let html = authors ? `${escapeHtml(authors)} ` : "";
  html += `${escapeHtml(title)}.`;
  if (siteName) {
    text += ` ${siteName}.`;
    html += ` ${escapeHtml(siteName)}.`;
  }
  if (url) {
    text += ` ${url}`;
    html += ` <a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`;
  }
  if (year) {
    text += ` (${year}).`;
    html += ` (${escapeHtml(year)}).`;
  }
  return pair(text, html);
}

function formatTurabian(entry) {
  // Turabian bibliography closely follows Chicago
  return formatChicago(entry);
}

function formatOscola(entry) {
  // OSCOLA: books Author, Title (Publisher Year); articles Author, 'Title' [Year] Journal Page
  const type = entry.type || "book";
  const list = authorList(entry);
  const authors = list.length
    ? list
        .map((a, i) => {
          if (!a.last && a.first) return a.first;
          // First author: First Last; subsequent similar
          return a.first ? `${a.first} ${a.last}` : a.last;
        })
        .join(" and ")
    : "";
  const title = clean(entry.title) || "Untitled";
  const year = clean(entry.year);

  if (type === "book") {
    const publisher = clean(entry.publisher);
    let text = authors ? `${authors}, ` : "";
    text += `${title}`;
    let html = authors ? `${escapeHtml(authors)}, ` : "";
    html += `${italic(escapeHtml(title))}`;
    const pubBit = [publisher, year].filter(Boolean).join(" ");
    if (pubBit) {
      text += ` (${pubBit})`;
      html += ` (${escapeHtml(pubBit)})`;
    }
    text += ".";
    html += ".";
    return pair(text, html);
  }

  if (type === "journal") {
    const journal = clean(entry.journal);
    const volume = clean(entry.volume);
    const pages = clean(entry.pages);
    let text = authors ? `${authors}, ` : "";
    text += `'${title}'`;
    let html = authors ? `${escapeHtml(authors)}, ` : "";
    html += `&lsquo;${escapeHtml(title)}&rsquo;`;
    if (year) {
      text += ` [${year}]`;
      html += ` [${escapeHtml(year)}]`;
    }
    if (volume) {
      text += ` ${volume}`;
      html += ` ${escapeHtml(volume)}`;
    }
    if (journal) {
      text += ` ${journal}`;
      html += ` ${escapeHtml(journal)}`;
    }
    if (pages) {
      text += ` ${pages}`;
      html += ` ${escapeHtml(pages)}`;
    }
    text += ".";
    html += ".";
    return pair(text, html);
  }

  const siteName = clean(entry.siteName);
  const url = clean(entry.url);
  let text = authors ? `${authors}, ` : "";
  text += `'${title}'`;
  let html = authors ? `${escapeHtml(authors)}, ` : "";
  html += `&lsquo;${escapeHtml(title)}&rsquo;`;
  if (siteName) {
    text += ` (${siteName}`;
    html += ` (${escapeHtml(siteName)}`;
    if (year) {
      text += `, ${year}`;
      html += `, ${escapeHtml(year)}`;
    }
    text += ")";
    html += ")";
  } else if (year) {
    text += ` (${year})`;
    html += ` (${escapeHtml(year)})`;
  }
  if (url) {
    text += ` <${url}>`;
    html += ` &lt;<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>&gt;`;
  }
  text += ".";
  html += ".";
  return pair(text, html);
}

const FORMATTERS = {
  apa: formatApa,
  mla: formatMla,
  chicago: formatChicago,
  harvard: formatHarvard,
  ieee: formatIeee,
  vancouver: formatVancouver,
  ama: formatAma,
  acs: formatAcs,
  turabian: formatTurabian,
  oscola: formatOscola,
};

/** Styles that use sequential numeric markers [1], [2], … */
export const NUMERIC_STYLES = new Set(["ieee", "vancouver", "ama"]);

/**
 * Prefix a formatted reference with [n] for numeric styles (IEEE, Vancouver, AMA).
 * @returns {{ text: string, html: string }}
 */
export function withReferenceNumber(formatted, number, styleId) {
  if (!NUMERIC_STYLES.has(styleId) || !number) return formatted;
  const prefix = `[${number}] `;
  return {
    text: prefix + (formatted?.text || ""),
    html: escapeHtml(prefix) + (formatted?.html || ""),
  };
}

/**
 * Assign 1-based reference numbers to a list of citations for numeric styles.
 * Order: oldest first (order of first appearance / save time ascending).
 * Returns a Map of citation id → number.
 */
export function assignReferenceNumbers(items) {
  const map = new Map();
  if (!Array.isArray(items) || !items.length) return map;
  const ordered = [...items].sort(
    (a, b) => (a.createdAt || 0) - (b.createdAt || 0)
  );
  ordered.forEach((c, i) => {
    if (c?.id) map.set(c.id, i + 1);
  });
  return map;
}

/**
 * Format entry in the requested style (bibliography / reference list).
 * For numeric styles, pass options.number to auto-prefix [n].
 * @param {object} entry
 * @param {string} styleId
 * @param {{ number?: number }} [options]
 * @returns {{ text: string, html: string }}
 */
export function formatCitation(entry, styleId = "apa", options = {}) {
  const fn = FORMATTERS[styleId] || formatApa;
  const formatted = fn(entry || {});
  if (NUMERIC_STYLES.has(styleId) && options.number) {
    return withReferenceNumber(formatted, options.number, styleId);
  }
  return formatted;
}

/** @deprecated use formatCitation */
export function formatApaExport(entry) {
  return formatApa(entry);
}

/* ─── In-text (parenthetical / narrative) citations ─── */

function lastNames(list) {
  return list.map((a) => a.last || a.first || "").filter(Boolean);
}

/** APA 7 parenthetical: (Author, Year) / (Author & Author, Year) / (Author et al., Year) */
function inTextApa(entry) {
  const list = authorList(entry);
  const year = yearPart(entry.year);
  const names = lastNames(list);
  let authorPart = "n.d.";
  if (names.length === 1) authorPart = names[0];
  else if (names.length === 2) authorPart = `${names[0]} & ${names[1]}`;
  else if (names.length >= 3) authorPart = `${names[0]} et al.`;
  const text = `(${authorPart}, ${year})`;
  return pair(text, escapeHtml(text));
}

/** MLA 9 parenthetical: (Author page) or (Author) — we omit page when unknown */
function inTextMla(entry) {
  const list = authorList(entry);
  const names = lastNames(list);
  let authorPart = "";
  if (names.length === 1) authorPart = names[0];
  else if (names.length === 2) authorPart = `${names[0]} and ${names[1]}`;
  else if (names.length >= 3) authorPart = `${names[0]} et al.`;
  const pages = clean(entry.pages);
  const text = pages ? `(${authorPart} ${pages})` : `(${authorPart})`;
  return pair(text, escapeHtml(text));
}

/** Chicago author-date parenthetical: (Author Year) */
function inTextChicago(entry) {
  const list = authorList(entry);
  const year = yearPart(entry.year);
  const names = lastNames(list);
  let authorPart = "n.d.";
  if (names.length === 1) authorPart = names[0];
  else if (names.length === 2) authorPart = `${names[0]} and ${names[1]}`;
  else if (names.length === 3)
    authorPart = `${names[0]}, ${names[1]}, and ${names[2]}`;
  else if (names.length >= 4) authorPart = `${names[0]} et al.`;
  const text = `(${authorPart} ${year})`;
  return pair(text, escapeHtml(text));
}

/** Harvard parenthetical: (Author, Year) */
function inTextHarvard(entry) {
  return inTextApa(entry);
}

/** IEEE / Vancouver / AMA numeric in-text: [n] */
function inTextNumeric(_entry, num = 1) {
  const n = Number(num) > 0 ? Number(num) : 1;
  const text = `[${n}]`;
  return pair(text, escapeHtml(text));
}

/** ACS: similar to numeric or (Author Year) depending on journal; use author-year */
function inTextAcs(entry) {
  return inTextApa(entry);
}

/** Turabian: author-date like Chicago */
function inTextTurabian(entry) {
  return inTextChicago(entry);
}

/** OSCOLA: footnote style — show Author (Year) as a simple in-text marker */
function inTextOscola(entry) {
  const list = authorList(entry);
  const year = clean(entry.year) || "n.d.";
  const names = lastNames(list);
  let authorPart = "n.d.";
  if (names.length === 1) authorPart = names[0];
  else if (names.length >= 2) authorPart = `${names[0]} et al`;
  const text = `${authorPart} (${year})`;
  return pair(text, escapeHtml(text));
}

const INTEXT_FORMATTERS = {
  apa: inTextApa,
  mla: inTextMla,
  chicago: inTextChicago,
  harvard: inTextHarvard,
  ieee: (e, n) => inTextNumeric(e, n),
  vancouver: (e, n) => inTextNumeric(e, n),
  ama: (e, n) => inTextNumeric(e, n),
  acs: inTextAcs,
  turabian: inTextTurabian,
  oscola: inTextOscola,
};

/**
 * Format an in-text (parenthetical) citation for the requested style.
 * For numeric styles (IEEE, Vancouver, AMA), pass options.number for auto-renumbering.
 * @param {object} entry
 * @param {string} styleId
 * @param {{ number?: number }} [options]
 * @returns {{ text: string, html: string }}
 */
export function formatInTextCitation(entry, styleId = "apa", options = {}) {
  const num = options.number;
  if (NUMERIC_STYLES.has(styleId)) {
    return inTextNumeric(entry, num ?? 1);
  }
  const fn = INTEXT_FORMATTERS[styleId] || inTextApa;
  return fn(entry || {});
}

export const EMPTY_FORM = {
  type: "book",
  style: "apa",
  authorsText: "",
  authors: [{ first: "", last: "" }],
  year: "",
  month: "",
  day: "",
  title: "",
  publisher: "",
  journal: "",
  volume: "",
  issue: "",
  pages: "",
  siteName: "",
  doi: "",
  url: "",
};
