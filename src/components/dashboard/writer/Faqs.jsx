import { useState } from "react";
import Button from "../../ui/Button";

const empty = { question: "", answer: "", order: 0 };

export default function WriterFaqs({ faqs = [], onCreate, onUpdate, onDelete }) {
  const [mode, setMode] = useState("list");
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState(empty);

  const sorted = [...(Array.isArray(faqs) ? faqs : [])].sort(
    (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || String(a.question || "").localeCompare(String(b.question || ""))
  );

  const openCreate = () => {
    setEdit(null);
    setForm({ ...empty, order: sorted.length + 1 });
    setMode("form");
  };

  const openEdit = (f) => {
    setEdit(f);
    setForm({
      question: f.question || "",
      answer: f.answer || "",
      order: Number(f.order) || 0,
    });
    setMode("form");
  };

  if (mode === "form") {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">
          {edit ? "Edit FAQ" : "New FAQ"}
        </h2>
        <form
          className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            const payload = {
              question: form.question.trim(),
              answer: form.answer.trim(),
              order: Number(form.order) || 0,
            };
            if (edit) onUpdate?.(edit.id, payload);
            else onCreate?.(payload);
            setMode("list");
            setEdit(null);
            setForm(empty);
          }}
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium">Question</label>
            <input
              required
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Answer</label>
            <textarea
              required
              rows={5}
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Display order</label>
            <input
              type="number"
              min={0}
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit">{edit ? "Update" : "Create"}</Button>
            <Button type="button" variant="ghost" onClick={() => { setMode("list"); setEdit(null); }}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">FAQ</h2>
          <p className="text-sm text-slate">Manage questions shown on the public FAQ page and Home.</p>
        </div>
        <Button type="button" onClick={openCreate}>
          Add FAQ
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-slate">
          No FAQs yet. Add your first question.
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((f) => (
            <div key={f.id} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate">#{f.order ?? "—"}</div>
                  <h3 className="font-semibold text-ink">{f.question}</h3>
                  <p className="mt-1 text-sm text-ink-soft whitespace-pre-wrap">{f.answer}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button type="button" className="text-sm font-medium text-blue hover:underline" onClick={() => openEdit(f)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-sm font-medium text-danger hover:underline"
                    onClick={() => {
                      if (window.confirm("Delete this FAQ?")) onDelete?.(f.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
