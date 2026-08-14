/**
 * Writers Axis brand mark — pen tip over a subtle axis / page.
 * Inline SVG so it scales cleanly in header, footer, and favicon.
 */
export default function Logo({ className = "", size = 32, showWordmark = false, wordmarkClass = "" }) {
  const s = Number(size) || 32;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={s}
        height={s}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Soft page / card */}
        <rect x="4" y="6" width="26" height="28" rx="4" fill="#eaf3ff" />
        <rect x="4" y="6" width="26" height="28" rx="4" stroke="#007BFF" strokeWidth="1.5" opacity="0.35" />
        {/* Ruled lines */}
        <path d="M10 14h14M10 19h14M10 24h10" stroke="#007BFF" strokeWidth="1.25" strokeLinecap="round" opacity="0.45" />
        {/* Pen body */}
        <path
          d="M22 8.5 L30.5 17 L28 19.5 L19.5 11 Z"
          fill="#007BFF"
        />
        {/* Pen tip */}
        <path d="M19.5 11 L17.2 13.3 L20.8 16.9 L23.1 14.6 Z" fill="#0056b3" />
        {/* Gold accent dot (axis point) */}
        <circle cx="29.5" cy="29.5" r="3.2" fill="#FFD700" stroke="#c9a600" strokeWidth="0.8" />
        {/* Small axis cross */}
        <path d="M29.5 27.2v4.6M27.2 29.5h4.6" stroke="#12151a" strokeWidth="1" strokeLinecap="round" opacity="0.55" />
      </svg>
      {showWordmark && (
        <span className={`font-display font-semibold tracking-tight text-ink ${wordmarkClass}`}>
          Writers Axis
        </span>
      )}
    </span>
  );
}
