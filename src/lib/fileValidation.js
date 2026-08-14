/**
 * Allowed upload types for order briefs and delivery files.
 * Max size: 10 MB per file.
 */

export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_EXTENSIONS = [
  // Documents
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".zip",
  // Images
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".svg",
];

export const ALLOWED_MIME_TYPES = new Set([
  // Documents
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/zip",
  "application/x-zip-compressed",
  "multipart/x-zip",
  // Images
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

export const ACCEPT_ATTR = ALLOWED_EXTENSIONS.join(",");

export function fmtBytes(n) {
  if (n == null || Number.isNaN(Number(n))) return "—";
  const v = Number(n);
  if (v < 1024) return v + " B";
  if (v < 1024 * 1024) return (v / 1024).toFixed(1) + " KB";
  return (v / (1024 * 1024)).toFixed(1) + " MB";
}

function extensionOf(name = "") {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i).toLowerCase() : "";
}

/**
 * Validate a single File. Returns { ok: true } or { ok: false, error: string }
 */
export function validateUploadFile(file) {
  if (!file) return { ok: false, error: "No file selected." };

  const ext = extensionOf(file.name);
  const mimeOk = !file.type || ALLOWED_MIME_TYPES.has(file.type);
  const extOk = ALLOWED_EXTENSIONS.includes(ext);

  if (!extOk && !mimeOk) {
    return {
      ok: false,
      error: `"${file.name}" is not allowed. Use PDF, Word, Excel, PowerPoint, ZIP, or images (JPG, PNG, WebP, SVG).`,
    };
  }
  if (!extOk) {
    return {
      ok: false,
      error: `"${file.name}" must be one of: ${ALLOWED_EXTENSIONS.join(", ")}`,
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      error: `"${file.name}" is ${fmtBytes(file.size)}. Maximum size is 10 MB per file.`,
    };
  }

  if (file.size <= 0) {
    return { ok: false, error: `"${file.name}" is empty and cannot be uploaded.` };
  }

  return { ok: true };
}

/**
 * Validate a FileList / array. Returns { accepted: File[], errors: string[] }
 */
export function filterValidFiles(fileList) {
  const accepted = [];
  const errors = [];
  for (const file of Array.from(fileList || [])) {
    const res = validateUploadFile(file);
    if (res.ok) accepted.push(file);
    else errors.push(res.error);
  }
  return { accepted, errors };
}

export const UPLOAD_HINT =
  "PDF, Word, Excel, PPT, ZIP, or images (JPG, PNG, WebP, SVG) · max 10 MB each";
