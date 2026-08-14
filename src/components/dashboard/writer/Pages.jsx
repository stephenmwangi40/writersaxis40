import { useState, useEffect } from "react";
import Button from "../../ui/Button";
import { formatDate } from "../../../lib/dates";

const SLUGS = [
  { id: "policies", label: "Policies" },
  { id: "privacy", label: "Privacy Policy" },
  { id: "terms", label: "Terms of Service" },
];

export default function WriterPages({ pages = [], onSave, onDelete }) {
  const [active, setActive] = useState("policies");
  const existing = pages.find((p) => p.id === active || p.slug === active);
  const [form, setForm] = useState({ title: "", body: "" });

  useEffect(() => {
    const p = pages.find((x) => x.id === active || x.slug === active);
    setForm({
      title: p?.title || SLUGS.find((s) => s.id === active)?.label || "",
      body: p?.body || "",
    });
  }, [active, pages]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Site pages</h2>
        <p className="text-sm text-slate">Edit Policies, Privacy, and Terms — changes appear on the public site and customer dashboard.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SLUGS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActive(s.id)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
              active === s.id ? "border-blue bg-blue-tint text-blue-dark" : "border-line text-slate hover:border-blue"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <form
        className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSave?.({
            id: active,
            slug: active,
            title: form.title,
            body: form.body,
            updatedAt: new Date().toISOString().slice(0, 10),
          });
        }}
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium">Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Body</label>
          <textarea
            required
            rows={12}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 font-mono text-sm outline-none focus:border-blue"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">{existing ? "Update page" : "Create page"}</Button>
          {existing && (
            <Button type="button" variant="ghost" className="text-danger" onClick={() => onDelete?.(active)}>
              Delete
            </Button>
          )}
          <a href={`/${active}`} target="_blank" rel="noreferrer" className="inline-flex items-center text-sm text-blue hover:underline">
            View public page →
          </a>
        </div>
        {existing?.updatedAt && <p className="text-xs text-slate">Last updated: {formatDate(existing.updatedAt)}</p>}
      </form>
    </div>
  );
}
