/**
 * Citation-page SVGs — split for code-splitting / lazy load.
 * Brand: blue #007BFF, gold #FFD700.
 */

export function CitationHeroSvg({ className = "h-40 w-full max-w-sm" }) {
  return (
    <svg viewBox="0 0 320 180" className={className} fill="none" aria-hidden>
      <rect
        x="24"
        y="28"
        width="120"
        height="130"
        rx="12"
        fill="#eaf3ff"
        stroke="#007BFF"
        strokeWidth="1.5"
        strokeOpacity="0.45"
      />
      <path
        d="M42 52h84M42 68h84M42 84h56"
        stroke="#007BFF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path d="M42 108h70" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
      <path
        d="M48 130c0-8 6-14 12-14v8c-3 0-5 2-5 6h8v14H48v-14z"
        fill="#FFD700"
        opacity="0.9"
      />
      <path
        d="M72 130c0-8 6-14 12-14v8c-3 0-5 2-5 6h8v14H72v-14z"
        fill="#FFD700"
        opacity="0.9"
      />
      <rect x="168" y="36" width="56" height="28" rx="14" fill="#007BFF" />
      <text
        x="196"
        y="54"
        textAnchor="middle"
        fill="#fff"
        fontSize="12"
        fontWeight="600"
        fontFamily="system-ui,sans-serif"
      >
        APA
      </text>
      <rect x="232" y="36" width="56" height="28" rx="14" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <text
        x="260"
        y="54"
        textAnchor="middle"
        fill="#007BFF"
        fontSize="12"
        fontWeight="600"
        fontFamily="system-ui,sans-serif"
      >
        MLA
      </text>
      <rect x="168" y="76" width="72" height="28" rx="14" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <text
        x="204"
        y="94"
        textAnchor="middle"
        fill="#007BFF"
        fontSize="11"
        fontWeight="600"
        fontFamily="system-ui,sans-serif"
      >
        Chicago
      </text>
      <rect
        x="248"
        y="76"
        width="56"
        height="28"
        rx="14"
        fill="#eaf3ff"
        stroke="#007BFF"
        strokeWidth="1.25"
      />
      <text
        x="276"
        y="94"
        textAnchor="middle"
        fill="#0056b3"
        fontSize="11"
        fontWeight="600"
        fontFamily="system-ui,sans-serif"
      >
        IEEE
      </text>
      <circle cx="220" cy="140" r="22" fill="#007BFF" opacity="0.12" />
      <circle cx="220" cy="140" r="14" fill="#007BFF" />
      <path
        d="M212 140l5 5 11-12"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="268" cy="148" r="8" fill="#FFD700" />
    </svg>
  );
}

export function CitationBookSvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <path
        d="M10 12h20a4 4 0 014 4v22a3 3 0 01-3 3H12a4 4 0 01-4-4V14a2 2 0 012-2z"
        fill="#eaf3ff"
        stroke="#007BFF"
        strokeWidth="1.75"
      />
      <path d="M14 12v28" stroke="#007BFF" strokeWidth="1.5" opacity="0.4" />
      <path
        d="M18 20h12M18 26h10M18 32h8"
        stroke="#007BFF"
        strokeWidth="1.75"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="36" cy="34" r="8" fill="#FFD700" />
      <path
        d="M33 34h6M36 31v6"
        stroke="#12151a"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

export function CitationStylesSvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <rect x="6" y="10" width="36" height="10" rx="5" fill="#007BFF" />
      <rect x="6" y="24" width="28" height="10" rx="5" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <rect x="6" y="38" width="22" height="6" rx="3" fill="#FFD700" opacity="0.85" />
    </svg>
  );
}

export function CitationPrivacySvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <path
        d="M24 6l14 6v12c0 10-6 16-14 18-8-2-14-8-14-18V12l14-6z"
        fill="#eaf3ff"
        stroke="#007BFF"
        strokeWidth="1.75"
      />
      <path
        d="M18 24l4 4 8-9"
        stroke="#007BFF"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="36" r="8" fill="#FFD700" />
      <path d="M36 32v5M36 39.5v.5" stroke="#12151a" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function CitationEmptySvg({ className = "h-28 w-full max-w-[200px] mx-auto" }) {
  return (
    <svg viewBox="0 0 200 120" className={className} fill="none" aria-hidden>
      <rect
        x="40"
        y="20"
        width="120"
        height="80"
        rx="10"
        fill="#f3f4f5"
        stroke="#e6e8eb"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />
      <path
        d="M70 48h60M70 62h44M70 76h52"
        stroke="#94a3b8"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      />
      <circle cx="100" cy="40" r="14" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path
        d="M94 40h12M100 34v12"
        stroke="#007BFF"
        strokeWidth="1.75"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
