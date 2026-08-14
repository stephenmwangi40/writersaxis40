import { useRef, useState, useMemo, useEffect } from "react";
import Button from "../../ui/Button";
import SimpleEditor from "../../ui/SimpleEditor";
import { plainExcerpt } from "../../../lib/markdown";

const PAGE_SIZE = 6;
const empty = { title: "", imageUrl: "", author: "", date: "", body: "" };

const EXAMPLE_JSON = `[
  {
    "title": "How a shared status ribbon cuts check-in calls",
    "imageUrl": "https://images.unsplash.com/photo-1553877522-43274bbae9c4?w=800&h=450&fit=crop",
    "author": "Admin Desk",
    "date": "2026-07-12",
    "body": "When client and writer share one status ribbon — Assigned, Drafting, Review, Delivered — the need for check-in calls drops sharply.\\n\\nStart with a clear brief, assign a specialist, and keep every revision on the same order card."
  },
  {
    "title": "Pricing writing work by the word without surprises",
    "imageUrl": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=450&fit=crop",
    "author": "Theo Marsh",
    "date": "2026-06-28",
    "body": "Transparent per-word rates help clients budget and writers plan capacity.\\n\\nWe still recommend a short scope call for research-heavy pieces."
  }
]`;

function normalizeBlogItem(raw, index) {
  if (!raw || typeof raw !== "object") {
    return { error: `Item ${index + 1}: expected an object` };
  }
  const title = String(raw.title || "").trim();
  const body = String(raw.body || raw.content || "").trim();
  if (!title) return { error: `Item ${index + 1}: missing "title"` };
  if (!body) return { error: `Item ${index + 1}: missing "body"` };

  let date = String(raw.date || "").trim();
  if (!date) date = new Date().toISOString().slice(0, 10);
  if (date.includes("T")) date = date.slice(0, 10);

  return {
    item: {
      title,
      imageUrl: String(raw.imageUrl || raw.image || "").trim(),
      author: String(raw.author || "Admin Desk").trim() || "Admin Desk",
      date,
      body,
    },
  };
}

function parseBlogJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return { error: "Invalid JSON: " + (e.message || "parse failed") };
  }

  let list;
  if (Array.isArray(data)) {
    list = data;
  } else if (data && Array.isArray(data.blogs)) {
    list = data.blogs;
  } else if (data && Array.isArray(data.posts)) {
    list = data.posts;
  } else if (data && typeof data === "object" && (data.title || data.body)) {
    list = [data];
  } else {
    return {
      error:
        'JSON must be an array of posts, or an object with a "blogs" / "posts" array. Each item needs title and body.',
    };
  }

  if (list.length === 0) return { error: "No posts found in the file." };

  const items = [];
  const errors = [];
  list.forEach((raw, i) => {
    const result = normalizeBlogItem(raw, i);
    if (result.error) errors.push(result.error);
    else items.push(result.item);
  });

  if (errors.length && items.length === 0) {
    return { error: errors.slice(0, 5).join(" · ") };
  }
  return { items, warnings: errors };
}

export default function WriterBlogs({ blogs = [], onCreate, onUpdate, onDelete, onBulkCreate }) {
  const [mode, setMode] = useState("list");
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState(empty);
  const [importMsg, setImportMsg] = useState(null);
  const [importing, setImporting] = useState(false);
  const [page, setPage] = useState(1);
  const fileRef = useRef(null);

  const openCreate = () => {
    setEdit(null);
    setForm({ ...empty, date: new Date().toISOString().slice(0, 10), author: "Admin Desk" });
    setMode("form");
  };
  const openEdit = (b) => {
    setEdit(b);
    setForm({ title: b.title, imageUrl: b.imageUrl || "", author: b.author, date: b.date, body: b.body });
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
      const parsed = parseBlogJson(text);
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
        text: `Imported ${parsed.items.length} post${parsed.items.length === 1 ? "" : "s"}${warn}.`,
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
    a.download = "blogs-example.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Hooks must run unconditionally (before any early return) to avoid React #300
  const sorted = useMemo(
    () => [...blogs].sort((a, b) => (b.date || "").localeCompare(a.date || "")),
    [blogs]
  );
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  if (mode === "form") {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{edit ? "Edit blog post" : "New blog post"}</h2>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Title</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Image URL</label>
            <input type="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://…" className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue" />
            {form.imageUrl && <img src={form.imageUrl} alt="" className="mt-2 h-32 w-full rounded-lg object-cover" onError={(e) => { e.target.style.display = "none"; }} />}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Author</label>
              <input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Date</label>
              <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue" />
            </div>
          </div>
          <SimpleEditor
            label="Body"
            required
            value={form.body}
            onChange={(body) => setForm({ ...form, body })}
            placeholder="Write your post… Use the toolbar for headings, lists, and code blocks."
            rows={16}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{edit ? "Save changes" : "Publish post"}</Button>
            <Button type="button" variant="outline" onClick={() => { setMode("list"); setEdit(null); }}>Cancel</Button>
          </div>
          <p className="text-xs text-slate">Published posts appear on the public <strong>/blogs</strong> page.</p>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Blog posts</h2>
          <p className="text-sm text-slate">Create and manage posts shown on the marketing site.</p>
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
          <Button size="sm" onClick={openCreate} className="w-full sm:w-auto">+ New post</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-line bg-white/80 p-4 text-sm text-slate">
        <p className="font-medium text-ink">Bulk import from JSON</p>
        <p className="mt-1">
          Upload a <code className="rounded bg-slate-tint px-1">.json</code> file that is either an{" "}
          <strong>array of posts</strong> or an object with a <code className="rounded bg-slate-tint px-1">blogs</code> array.
          Each post needs <code className="rounded bg-slate-tint px-1">title</code> and{" "}
          <code className="rounded bg-slate-tint px-1">body</code> (markdown or plain text). Optional:{" "}
          <code className="rounded bg-slate-tint px-1">imageUrl</code>,{" "}
          <code className="rounded bg-slate-tint px-1">author</code>,{" "}
          <code className="rounded bg-slate-tint px-1">date</code> (YYYY-MM-DD).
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
        {pageItems.map((b) => (
          <div key={b.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:p-5">
            {b.imageUrl ? (
              <img src={b.imageUrl} alt="" className="h-24 w-full shrink-0 rounded-xl object-cover sm:h-20 sm:w-32" />
            ) : (
              <div className="flex h-24 w-full shrink-0 items-center justify-center rounded-xl bg-slate-tint text-xs text-slate sm:h-20 sm:w-32">No image</div>
            )}
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-ink">{b.title}</div>
              <div className="mt-1 text-xs text-slate">{b.author} · {b.date}</div>
              <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{plainExcerpt(b.body, 160)}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <a href="/blogs" target="_blank" rel="noreferrer" className="inline-flex items-center rounded-[10px] border border-line px-3 py-1.5 text-sm font-semibold text-ink hover:border-blue hover:text-blue">View on site</a>
              <Button size="sm" variant="outline" onClick={() => openEdit(b)}>Edit</Button>
              <Button size="sm" variant="danger" onClick={() => { if (window.confirm("Delete this post?")) onDelete(b.id); }}>Delete</Button>
            </div>
          </div>
        ))}
        {sorted.length === 0 && <p className="rounded-2xl border border-line bg-white py-10 text-center text-slate">No posts yet. Create the first one or upload a JSON file.</p>}
      </div>

      {sorted.length > 0 && totalPages > 1 && (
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
            Page {safePage} of {totalPages} · {sorted.length} posts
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
