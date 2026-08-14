/**
 * Lightweight syntax highlighter (no external deps).
 * Languages: js/ts/jsx, python, html, css, json, bash, sql, markdown
 */

const KEYWORDS = {
  js: "const let var function return if else for while do switch case break continue class extends new this super import export from default async await try catch finally throw typeof instanceof in of void delete yield true false null undefined".split(" "),
  python: "def return if elif else for while break continue class import from as with try except finally raise lambda True False None and or not in is pass yield async await global nonlocal".split(" "),
  sql: "select from where join left right inner outer on group by order limit insert into values update set delete create table alter drop and or not null as in is like between distinct count sum avg min max".split(" "),
  bash: "if then else elif fi for while do done case esac in function return echo export local readonly true false".split(" "),
};

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function span(cls, text) {
  return `<span class="hl-${cls}">${text}</span>`;
}

function highlightGeneric(code, lang) {
  const keys = KEYWORDS[lang] || KEYWORDS.js;
  let s = esc(code);

  // comments
  if (lang === "python") {
    s = s.replace(/(#.*)$/gm, (m) => span("comment", m));
  } else if (lang === "sql" || lang === "bash") {
    s = s.replace(/(--.*)$/gm, (m) => span("comment", m));
    s = s.replace(/(\/\*[\s\S]*?\*\/)/g, (m) => span("comment", m));
  } else {
    s = s.replace(/(\/\/.*)$/gm, (m) => span("comment", m));
    s = s.replace(/(\/\*[\s\S]*?\*\/)/g, (m) => span("comment", m));
  }

  // strings (avoid replacing inside already-spanned - simple pass)
  s = s.replace(/(&quot;|&#039;|`)(?:(?!\1)[\s\S])*\1/g, (m) => span("string", m));
  s = s.replace(/(&quot;[^&]*(?:&(?!quot;)[^&]*)*&quot;)/g, (m) => span("string", m));
  s = s.replace(/'([^'\\]|\\.)*'/g, (m) => span("string", esc(m.replace(/&quot;/g, '"')).replace(/'/g, "&#039;")));
  // simpler string pass on original-like escaped content
  s = s.replace(/&quot;([^&]|&(?!quot;))*&quot;/g, (m) => span("string", m));
  s = s.replace(/&#039;([^&]|&(?!#039;))*&#039;/g, (m) => span("string", m));

  // numbers
  s = s.replace(/\b(\d+\.?\d*)\b/g, (m) => span("number", m));

  // keywords
  const kw = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  if (kw) {
    s = s.replace(new RegExp(`\\b(${kw})\\b`, "gi"), (m) => span("keyword", m));
  }

  // functions name(
  s = s.replace(/\b([A-Za-z_][\w]*)\s*(?=\()/g, (m, name) => {
    if (keys.includes(name)) return m;
    return span("function", name);
  });

  return s;
}

function highlightHtml(code) {
  let s = esc(code);
  s = s.replace(/(&lt;!--[\s\S]*?--&gt;)/g, (m) => span("comment", m));
  s = s.replace(/(&lt;\/?)([\w-]+)/g, (_, a, tag) => `${a}${span("tag", tag)}`);
  s = s.replace(/\s([\w-:]+)=/g, (m, attr) => m.replace(attr, span("attr", attr)));
  s = s.replace(/(&quot;[^&]*&quot;)/g, (m) => span("string", m));
  return s;
}

function highlightCss(code) {
  let s = esc(code);
  s = s.replace(/(\/\*[\s\S]*?\*\/)/g, (m) => span("comment", m));
  s = s.replace(/([.#]?[\w-]+)(\s*\{)/g, (_, sel, brace) => span("selector", sel) + brace);
  s = s.replace(/([\w-]+)(\s*:)/g, (_, prop, col) => span("attr", prop) + col);
  s = s.replace(/:\s*([^;{}]+)/g, (m) => m.replace(/:\s*/, ": ").replace(/([^;:]+)$/, (v) => span("string", v.trim()) || v));
  return s;
}

function highlightJson(code) {
  let s = esc(code);
  s = s.replace(/(&quot;[^&]*&quot;)(\s*:)/g, (_, key, col) => span("attr", key) + col);
  s = s.replace(/:\s*(&quot;[^&]*&quot;)/g, (_, v) => ": " + span("string", v));
  s = s.replace(/\b(true|false|null)\b/g, (m) => span("keyword", m));
  s = s.replace(/\b(-?\d+\.?\d*)\b/g, (m) => span("number", m));
  return s;
}

const ALIASES = {
  javascript: "js",
  jsx: "js",
  ts: "js",
  typescript: "js",
  tsx: "js",
  py: "python",
  shell: "bash",
  sh: "bash",
  zsh: "bash",
  yml: "bash",
  yaml: "bash",
  md: "js",
  html: "html",
  xml: "html",
  css: "css",
  scss: "css",
  json: "json",
  sql: "sql",
  bash: "bash",
  python: "python",
  js: "js",
};

export function highlightCode(code, lang = "") {
  const raw = String(code || "").replace(/\n$/, "");
  const l = ALIASES[(lang || "").toLowerCase()] || (lang || "js");
  try {
    if (l === "html") return highlightHtml(raw);
    if (l === "css") return highlightCss(raw);
    if (l === "json") return highlightJson(raw);
    return highlightGeneric(raw, l === "python" || l === "sql" || l === "bash" ? l : "js");
  } catch {
    return esc(raw);
  }
}
