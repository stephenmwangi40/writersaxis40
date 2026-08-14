import { useRef, useState } from "react";
import {
  filterValidFiles,
  ACCEPT_ATTR,
  UPLOAD_HINT,
  fmtBytes,
} from "../../../lib/fileValidation";

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Document list + upload for an order.
 * role: "customer" | "writer"
 */
export default function DocumentPanel({ orderId, documents = [], role = "customer", onUpload, onDelete }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fileError, setFileError] = useState("");
  const docs = (documents || []).filter((d) => d.orderId === orderId).slice().reverse();

  const handleFiles = async (fileList) => {
    if (!fileList?.length || !onUpload) return;
    const { accepted, errors } = filterValidFiles(fileList);
    setFileError(errors.length ? errors.join(" ") : "");
    if (!accepted.length) {
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setBusy(true);
    try {
      for (const file of accepted) {
        let dataUrl = null;
        try {
          if (file.size <= 2 * 1024 * 1024) dataUrl = await readFileAsDataURL(file);
        } catch {
          dataUrl = null;
        }
        onUpload({
          orderId,
          name: file.name,
          size: file.size,
          uploadedBy: role === "writer" ? "writer" : "customer",
          dataUrl,
        });
      }
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-ink">
          {role === "writer" ? "Files & delivery uploads" : "Briefs & reference files"}
        </h4>
        <span className="text-xs text-slate">
          {docs.length} file{docs.length === 1 ? "" : "s"}
        </span>
      </div>

      {docs.length === 0 ? (
        <p className="text-xs text-slate">No files uploaded yet.</p>
      ) : (
        <div className="doc-list">
          {docs.map((d) => (
            <div key={d.id} className="doc-item">
              <div className={`ic ${d.uploadedBy === "writer" ? "writer" : "customer"}`}>
                {d.uploadedBy === "writer" ? "AD" : "CL"}
              </div>
              <div className="meta">
                <strong className="truncate">{d.name}</strong>
                <span>
                  {fmtBytes(d.size)} · {d.uploadedBy === "writer" ? "Admin / writer" : "Client"}
                  {d.uploadedAt ? ` · ${d.uploadedAt}` : ""}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {d.dataUrl && (
                  <a
                    href={d.dataUrl}
                    download={d.name}
                    className="text-xs font-semibold text-blue hover:underline"
                  >
                    Download
                  </a>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className="text-xs font-semibold text-danger hover:underline"
                    onClick={() => onDelete(d.id)}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {onUpload && (
        <>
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
              handleFiles(e.dataTransfer.files);
            }}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={ACCEPT_ATTR}
              disabled={busy}
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div className="ic">📎</div>
            <strong>{busy ? "Uploading…" : "Drop files or click to upload"}</strong>
            <span>{UPLOAD_HINT}</span>
          </div>
          {fileError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-danger">{fileError}</p>
          )}
        </>
      )}
    </div>
  );
}
