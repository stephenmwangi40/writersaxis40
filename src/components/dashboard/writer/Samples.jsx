import { useRef, useState, useMemo, useEffect } from "react";
import Button from "../../ui/Button";
import SimpleEditor from "../../ui/SimpleEditor";
import { plainExcerpt } from "../../../lib/markdown";

const PAGE_SIZE = 6;
const empty = { category: "Business", subcategory: "", title: "", paper: "" };
const CATEGORIES = ["Business", "Research", "Brand", "PR", "Academic", "Editing", "Other"];

const EXAMPLE_JSON = `[
  {
    "category": "Business",
    "subcategory": "Pitch narrative",
    "title": "Series A narrative — fintech",
    "paper": "A six-page investor narrative covering problem, solution, market, and traction.\\n\\nWritten for a seed-to-Series A fintech raising a growth round. Tone: confident, concrete, free of jargon."
  },
  {
    "category": "Research",
    "subcategory": "Whitepaper",
    "title": "Market whitepaper — B2B SaaS",
    "paper": "Fourteen-page research overview with sourced claims, competitive landscape, and recommended positioning for a B2B analytics product entering mid-market."
  }
]`;

function normalizeSampleItem(raw, index) {
  if (!raw || typeof raw !== "object") {
    return { error: `Item ${index + 1}: expected an object` };
  }
  const title = String(raw.title || "").trim();
  const paper = String(raw.paper || raw.body || raw.content || "").trim();
  if (!title) return { error: `Item ${index + 1}: missing "title"` };
  if (!paper) return { error: `Item ${index + 1}: missing "paper"` };

  let category = String(raw.category || "Business").trim() || "Business";
  if (!CATEGORIES.includes(category)) {
    const match = CATEGORIES.find((c) => c.toLowerCase() === category.toLowerCase());
    if (match) category = match;
  }

  return {
    item: {
      category,
      subcategory: String(raw.subcategory || raw.subCategory || "").trim(),
      title,
      paper,
    },
  };
}

function parseSampleJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return { error: "Invalid JSON: " + (e.message || "parse failed") };
  }

  let list;
  if (Array.isArray(data)) {
    list = data;
  } else if (data && Array.isArray(data.samples)) {
    list = data.samples;
  } else if (data && typeof data === "object" && (data.title || data.paper)) {
    list = [data];
  } else {
    return {
      error:
        'JSON must be an array of samples, or an object with a "samples" array. Each item needs title and paper.',
    };
  }

  if (list.length === 0) return { error: "No samples found in the file." };

  const items = [];
  const errors = [];
  list.forEach((raw, i) => {
    const result = normalizeSampleItem(raw, i);
    if (result.error) errors.push(result.error);
    else items.push(result.item);
  });

  if (errors.length && items.length === 0) {
    return { error: errors.slice(0, 5).join(" · ") };
  }
  return { items, warnings: errors };
}

export default function WriterSamples({ samples = [], onCreate, onUpdate, onDelete, onBulkCreate }) {
  const [mode, setMode] = useState("list");
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState(empty);
  const [importMsg, setImportMsg] = useState(null);
  const [importing, setImporting] = useState(false);
  const [page, setPage] = useState(1);
  const fileRef = useRef(null);

  const openCreate = () => { setEdit(null); setForm(empty); setMode("form"); };
  const openEdit = (s) => {
    setEdit(s);
    setForm({ category: s.category, subcategory: s.subcategory || "", title: s.title, paper: s.paper });
    setMode("form");
  };

  const submit = (e) => {
    e.preventDefault();
    if (edit) onUpdate(edit.id, form);
    else onCreate(form);
    setMode("list");
    setEdit(null);
    setForm(empty);
  };

  const handleJsonFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImportMsg(null);
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = parseSampleJson(text);
      if (parsed.error) {
        setImportMsg({ type: "error", text: parsed.error });
        return;
      }
      if (typeof onBulkCreate === "function") {
        onBulkCreate(parsed.items);
      } else {
        parsed.items.forEach((item) => onCreate(item));
      }
      const warn =
        parsed.warnings?.length > 0
          ? ` (${parsed.warnings.length} skipped: ${parsed.warnings.slice(0, 2).join("; ")})`
          : "";
      setImportMsg({
        type: "ok",
        text: `Imported ${parsed.items.length} sample${parsed.items.length === 1 ? "" : "s"}${warn}.`,
      });
      setPage(1);
    } catch (err) {
      setImportMsg({ type: "error", text: err.message || "Failed to read file" });
    } finally {
      setImporting(false);
    }
  };

  const downloadExample = () => {
    const blob = new Blob([EXAMPLE_JSON], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "samples-example.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Hooks must run unconditionally (before any early return) to avoid React #300
  const totalPages = Math.max(1, Math.ceil(samples.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = samples.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  if (mode === "form") {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{edit ? "Edit sample" : "New writing sample"}</h2>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Subcategory</label>
              <input required value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} placeholder="e.g. Pitch narrative" className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue" />
          </div>
          <SimpleEditor
            label="Sample content"
            required
            value={form.paper}
            onChange={(paper) => setForm({ ...form, paper })}
            placeholder="Write or paste the sample… Use the toolbar for formatting and code blocks."
            rows={16}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{edit ? "Save changes" : "Add sample"}</Button>
            <Button type="button" variant="outline" onClick={() => { setMode("list"); setEdit(null); }}>Cancel</Button>
          </div>
          <p className="text-xs text-slate">Samples appear on the public <strong>/samples</strong> page.</p>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Writing samples</h2>
          <p className="text-sm text-slate">Showcase work by category for the marketing site.</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleJsonFile}
          />
          <Button
            size="sm"
            variant="outline"
            disabled={importing}
            onClick={() => fileRef.current?.click()}
            className="w-full sm:w-auto"
          >
            {importing ? "Importing…" : "Upload JSON"}
          </Button>
          <Button size="sm" onClick={openCreate} className="w-full sm:w-auto">+ New sample</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-line bg-white/80 p-4 text-sm text-slate">
        <p className="font-medium text-ink">Bulk import from JSON</p>
        <p className="mt-1">
          Upload a <code className="rounded bg-slate-tint px-1">.json</code> file that is either an{" "}
          <strong>array of samples</strong> or an object with a <code className="rounded bg-slate-tint px-1">samples</code> array.
          Each sample needs <code className="rounded bg-slate-tint px-1">title</code> and{" "}
          <code className="rounded bg-slate-tint px-1">paper</code> (markdown or plain text). Optional:{" "}
          <code className="rounded bg-slate-tint px-1">category</code>,{" "}
          <code className="rounded bg-slate-tint px-1">subcategory</code>.
        </p>
        <button
          type="button"
          onClick={downloadExample}
          className="mt-2 text-sm font-semibold text-blue hover:underline"
        >
          Download example JSON
        </button>
        {importMsg && (
          <p
            className={`mt-2 rounded-lg px-3 py-2 text-sm ${
              importMsg.type === "ok"
                ? "bg-emerald-50 text-emerald-800"
                : "bg-red-50 text-red-800"
            }`}
          >
            {importMsg.text}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {pageItems.map((s) => (
          <div key={s.id} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-blue">{s.category} · {s.subcategory}</div>
                <div className="mt-1 font-semibold text-ink">{s.title}</div>
                <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{plainExcerpt(s.paper, 180)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`/samples/${s.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-[10px] border border-line px-3 py-1.5 text-sm font-semibold text-ink hover:border-blue hover:text-blue">View on site</a>
                <Button size="sm" variant="outline" onClick={() => openEdit(s)}>Edit</Button>
                <Button size="sm" variant="danger" onClick={() => { if (window.confirm("Delete this sample?")) onDelete(s.id); }}>Delete</Button>
              </div>
            </div>
          </div>
        ))}
        {samples.length === 0 && <p className="rounded-2xl border border-line bg-white py-10 text-center text-slate">No samples yet. Add one or upload a JSON file.</p>}
      </div>

      {samples.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 hover:border-blue"
          >
            Previous
          </button>
          <span className="text-xs text-slate">
            Page {safePage} of {totalPages} · {samples.length} samples
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 hover:border-blue"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
