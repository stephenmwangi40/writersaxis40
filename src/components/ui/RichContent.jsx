import { markdownToHtml } from "../../lib/markdown";

/**
 * Renders blog/sample markdown (or plain text) as styled HTML.
 */
export default function RichContent({ content = "", className = "" }) {
  const html = markdownToHtml(content);

  if (!html) {
    return <p className="text-sm text-slate">No content yet.</p>;
  }

  return (
    <div
      className={`rich-content ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
