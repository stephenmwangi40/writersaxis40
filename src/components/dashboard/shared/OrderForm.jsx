import { useState, useEffect, useRef } from "react";
import Button from "../../ui/Button";
import {
  WORD_RATE,
  WORDS_PER_PAGE,
  priceFromWords,
  normalizePricing,
  getRateForLevel,
  DEFAULT_ACADEMIC_LEVELS,
} from "../../../lib/db";
import { filterValidFiles, ACCEPT_ATTR, UPLOAD_HINT, fmtBytes as fmtFileBytes } from "../../../lib/fileValidation";
import { useApp } from "../../../context/AppContext";
import ServiceSelect from "./ServiceSelect";
import { TIMEZONES, detectTimezone, SERVICE_OPTIONS } from "../../../lib/services";

function fmtBytes(n) {
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  return (n / (1024 * 1024)).toFixed(1) + " MB";
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Split legacy deadline "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm" */
function parseDeadline(raw) {
  if (!raw) return { date: "", time: "17:00" };
  const s = String(raw);
  if (s.includes("T")) {
    const [d, t] = s.split("T");
    return { date: d || "", time: (t || "17:00").slice(0, 5) };
  }
  if (s.includes(" ")) {
    const [d, t] = s.split(" ");
    return { date: d || "", time: (t || "17:00").slice(0, 5) };
  }
  return { date: s.slice(0, 10), time: "17:00" };
}

function defaultType() {
  return SERVICE_OPTIONS[0]?.value || "Science & Technical — Mathematics";
}

export default function OrderForm({
  initial,
  customers,
  onSubmit,
  onCancel,
  showCustomer = false,
  uploadRole = "customer",
  submitLabel,
  onDraftChange,
}) {
  const inputRef = useRef(null);
  const parsed = parseDeadline(initial?.deadline);

  const resolveType = (raw) => {
    if (raw && SERVICE_OPTIONS.some((o) => o.value === raw)) return raw;
    if (raw) return raw; // keep legacy free-text types if any
    return defaultType();
  };

  const [form, setForm] = useState(() => {
    const base = {
      title: "",
      type: defaultType(),
      words: 1100,
      pages: 4,
      academicLevel: "undergraduate",
      deadlineDate: parsed.date || "",
      deadlineTime: parsed.time || "17:00",
      timezone: detectTimezone(),
      notes: "",
      customerId: customers?.[0]?.id || "",
      status: "assigned",
      priority: false,
    };
    if (!initial) return base;
    return {
      ...base,
      ...initial,
      title: initial.title ?? base.title,
      type: resolveType(initial.type),
      words: initial.words ?? base.words,
      pages: initial.pages ?? base.pages,
      academicLevel: initial.academicLevel || base.academicLevel,
      deadlineDate: parsed.date || initial.deadlineDate || base.deadlineDate,
      deadlineTime: parsed.time || initial.deadlineTime || base.deadlineTime,
      timezone: initial.timezone || base.timezone,
      notes: initial.notes ?? base.notes,
      customerId: initial.customerId || base.customerId,
      status: initial.status || base.status,
      priority: !!initial.priority,
    };
  });
  const { pricing } = useApp();
  const normalizedPricing = normalizePricing(pricing);
  const academicLevels =
    normalizedPricing.academicLevels?.length > 0
      ? normalizedPricing.academicLevels
      : DEFAULT_ACADEMIC_LEVELS;
  const rate = getRateForLevel(normalizedPricing, form.academicLevel);
  const wpp =
    Number(normalizedPricing.wordsPerPage) > 0
      ? Number(normalizedPricing.wordsPerPage)
      : WORDS_PER_PAGE;
  /** Only admin/writer sees cost-per-word; customers only see the level name */
  const isAdminView = uploadRole === "writer" || showCustomer;
  const [files, setFiles] = useState([]);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    if (!initial) return;
    const p = parseDeadline(initial.deadline);
    setForm((f) => ({
      ...f,
      ...initial,
      type: resolveType(initial.type) || f.type,
      deadlineDate: p.date || initial.deadlineDate || f.deadlineDate,
      deadlineTime: p.time || initial.deadlineTime || f.deadlineTime,
      timezone: initial.timezone || f.timezone,
    }));
  }, [initial]);

  const setWords = (w) => {
    const words = Math.max(0, Number(w) || 0);
    setForm((f) => ({ ...f, words, pages: Math.max(1, Math.round(words / wpp)) }));
  };
  const setPages = (p) => {
    const pages = Math.max(1, Number(p) || 1);
    setForm((f) => ({ ...f, pages, words: pages * wpp }));
  };

  const base = priceFromWords(form.words, rate);
  const price = form.priority ? Math.round(base * 1.25 * 100) / 100 : base;

  useEffect(() => {
    if (typeof onDraftChange !== "function") return;
    onDraftChange({
      ...form,
      price,
      words: Number(form.words) || 0,
      pages: Number(form.pages) || 0,
    });
  }, [
    form.title,
    form.type,
    form.words,
    form.pages,
    form.academicLevel,
    form.deadlineDate,
    form.deadlineTime,
    form.timezone,
    form.priority,
    form.notes,
    price,
  ]);

  const addFiles = async (fileList) => {
    if (!fileList?.length) return;
    const { accepted, errors } = filterValidFiles(fileList);
    setFileError(errors.length ? errors.join(" ") : "");
    if (!accepted.length) {
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    const next = [];
    for (const file of accepted) {
      let dataUrl = null;
      try {
        if (file.size <= 2 * 1024 * 1024) dataUrl = await readFileAsDataURL(file);
      } catch {
        dataUrl = null;
      }
      next.push({ name: file.name, size: file.size, dataUrl, id: "f" + Date.now() + Math.random() });
    }
    setFiles((prev) => [...prev, ...next]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeFile = (id) => setFiles((prev) => prev.filter((f) => f.id !== id));

  const handle = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const deadline =
        form.deadlineDate && form.deadlineTime
          ? `${form.deadlineDate}T${form.deadlineTime}`
          : form.deadlineDate || "";
      const { deadlineDate, deadlineTime, ...rest } = form;
      await onSubmit({
        ...rest,
        deadline,
        timezone: form.timezone,
        academicLevel: form.academicLevel || "undergraduate",
        price,
        words: Number(form.words),
        pages: Number(form.pages),
        files,
        uploadRole,
      });
    } finally {
      setBusy(false);
    }
  };

  // Ensure timezone is in list (add if browser detected one not listed)
  const tzOptions = (() => {
    const list = [...TIMEZONES];
    if (form.timezone && !list.some((t) => t.value === form.timezone)) {
      list.unshift({ value: form.timezone, label: form.timezone });
    }
    return list;
  })();

  return (
    <form onSubmit={handle} className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-5 md:p-6">
      {showCustomer && customers && (
        <div>
          <label className="mb-1.5 block text-sm font-medium">Customer</label>
          <select
            value={form.customerId}
            onChange={(e) => setForm({ ...form, customerId: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            required
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label className="mb-1.5 block text-sm font-medium">Title</label>
        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          placeholder="Project title"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Service / subject</label>
        <ServiceSelect
          required
          value={form.type}
          onChange={(type) => setForm({ ...form, type })}
        />
        <p className="mt-1 text-xs text-slate">Search by subject, software, or category (e.g. SPSS, Nursing, Thesis).</p>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Academic level</label>
        <select
          required
          value={form.academicLevel || "undergraduate"}
          onChange={(e) => setForm({ ...form, academicLevel: e.target.value })}
          className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
        >
          {academicLevels.map((lvl) => (
            <option key={lvl.id} value={lvl.id}>
              {lvl.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-slate">
          {isAdminView
            ? `Rate for this level: $${rate.toFixed(3)} per word (admin only)`
            : "Select the academic level for this assignment."}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Words</label>
          <input
            type="number"
            min={50}
            value={form.words}
            onChange={(e) => setWords(e.target.value)}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          />
          {isAdminView && (
            <p className="mt-1 text-xs text-slate">${rate.toFixed(3)} per word</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Pages (~{wpp} words)</label>
          <input
            type="number"
            min={1}
            value={form.pages}
            onChange={(e) => setPages(e.target.value)}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Deadline date</label>
          <input
            type="date"
            required
            value={form.deadlineDate}
            onChange={(e) => setForm({ ...form, deadlineDate: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Deadline time</label>
          <input
            type="time"
            required
            value={form.deadlineTime}
            onChange={(e) => setForm({ ...form, deadlineTime: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Time zone</label>
          <select
            value={form.timezone}
            onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            required
          >
            {tzOptions.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate">Deadline is interpreted in this time zone.</p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Estimated price</label>
          <div className="rounded-[10px] border border-line bg-slate-tint px-3.5 py-2.5 font-semibold text-ink">
            ${price.toFixed(2)}
          </div>
          <p className="mt-1 text-xs text-slate">
            {form.words} words
            {isAdminView ? ` × $${rate.toFixed(3)}` : ""}
            {form.priority ? " · priority +25%" : ""}
          </p>
        </div>
      </div>
      {showCustomer && (
        <div>
          <label className="mb-1.5 block text-sm font-medium">Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          >
            {["assigned", "drafting", "review", "revision", "delivered", "cancelled"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!form.priority}
          onChange={(e) => setForm({ ...form, priority: e.target.checked })}
          className="rounded"
        />
        Priority 3-day turnaround (+25%)
      </label>
      <div>
        <label className="mb-1.5 block text-sm font-medium">Brief / notes</label>
        <textarea
          rows={3}
          value={form.notes || ""}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          placeholder="Audience, tone, key points…"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          {uploadRole === "writer" ? "Attach delivery or reference files" : "Upload brief / reference documents"}
        </label>
        <div
          className={`dropzone ${drag ? "dragover" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            addFiles(e.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT_ATTR}
            onChange={(e) => addFiles(e.target.files)}
            disabled={busy}
          />
          <div className="ic">📎</div>
          <strong>{uploadRole === "writer" ? "Add files for this order" : "Add briefs & reference documents"}</strong>
          <span>Drag & drop or click · {UPLOAD_HINT}</span>
        </div>
        {fileError && (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-danger">{fileError}</p>
        )}
        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-slate-tint/50 px-3 py-2 text-sm"
              >
                <span className="min-w-0 truncate font-medium text-ink">
                  {f.name}{" "}
                  <span className="font-normal text-slate">({fmtBytes(f.size)})</span>
                </span>
                <button
                  type="button"
                  className="shrink-0 text-xs font-semibold text-danger hover:underline"
                  onClick={() => removeFile(f.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" className="w-full sm:w-auto" disabled={busy}>
          {busy
            ? "Saving…"
            : submitLabel || (initial?.id ? "Save changes" : "Create order")}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
      </div>
      <p className="secure-badge text-xs">🔒 Secure checkout — funds held until draft approval</p>
    </form>
  );
}
