import { useRef } from "react";

/**
 * Simple markdown editor with toolbar (bold, italic, headings, lists, code).
 */
export default function SimpleEditor({
  value = "",
  onChange,
  label = "Content",
  placeholder = "Write your content…",
  rows = 14,
  required = false,
}) {
  const ref = useRef(null);

  const wrap = (before, after = before, placeholderText = "text") => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const selected = value.slice(start, end) || placeholderText;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + before.length + selected.length + after.length;
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
      // keep cursor usable
      if (!value.slice(start, end)) {
        el.setSelectionRange(start + before.length, start + before.length + selected.length);
      } else {
        el.setSelectionRange(pos, pos);
      }
    });
  };

  const linePrefix = (prefix) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const next = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + prefix.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const insertCodeBlock = () => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const selected = value.slice(start, end) || "your code here";
    const block = `\n\`\`\`js\n${selected}\n\`\`\`\n`;
    const next = value.slice(0, start) + block + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const codeStart = start + "\n```js\n".length;
      el.setSelectionRange(codeStart, codeStart + selected.length);
    });
  };

  const tools = [
    { label: "B", title: "Bold", action: () => wrap("**", "**", "bold text"), className: "font-bold" },
    { label: "I", title: "Italic", action: () => wrap("*", "*", "italic text"), className: "italic" },
    { label: "H2", title: "Heading", action: () => linePrefix("## ") },
    { label: "H3", title: "Subheading", action: () => linePrefix("### ") },
    { label: "• List", title: "Bullet list", action: () => linePrefix("- ") },
    { label: "1. List", title: "Numbered list", action: () => linePrefix("1. ") },
    { label: "Quote", title: "Quote", action: () => linePrefix("> ") },
    { label: "</>", title: "Inline code", action: () => wrap("`", "`", "code") },
    { label: "{ }", title: "Code block", action: insertCodeBlock },
    {
      label: "Link",
      title: "Link",
      action: () => wrap("[", "](https://)", "link text"),
    },
  ];

  return (
    <div>
      {label && <label className="mb-1.5 block text-sm font-medium">{label}</label>}
      <div className="overflow-hidden rounded-[10px] border border-line focus-within:border-blue focus-within:ring-2 focus-within:ring-blue/20">
        <div className="flex flex-wrap gap-0.5 border-b border-line bg-slate-tint/60 px-1.5 py-1.5">
          {tools.map((t) => (
            <button
              key={t.title}
              type="button"
              title={t.title}
              onClick={t.action}
              className={`rounded px-2 py-1 text-xs font-semibold text-ink hover:bg-white ${t.className || ""}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <textarea
          ref={ref}
          required={required}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full resize-y border-0 bg-white px-3.5 py-3 font-mono text-[0.9rem] leading-relaxed text-ink outline-none"
        />
      </div>
      <p className="mt-1.5 text-xs text-slate">
        Toolbar or markdown: <strong>**bold**</strong>, lists, tables, task lists <code className="rounded bg-slate-tint px-1">- [ ]</code>, and code fences{" "}
        <code className="rounded bg-slate-tint px-1">```js</code> with syntax highlighting.
      </p>
    </div>
  );
}
