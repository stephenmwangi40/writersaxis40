/**
 * Plagiarism-checker page SVGs — lazy-loadable.
 * Brand: blue #007BFF, gold #FFD700, danger accents.
 */

export function PlagHeroSvg({ className = "h-40 w-full max-w-sm" }) {
  return (
    <svg viewBox="0 0 320 180" className={className} fill="none" aria-hidden>
      {/* Document card */}
      <rect
        x="28"
        y="24"
        width="140"
        height="132"
        rx="12"
        fill="#eaf3ff"
        stroke="#007BFF"
        strokeWidth="1.5"
        strokeOpacity="0.45"
      />
      <path
        d="M48 48h100M48 64h100M48 80h72M48 96h88"
        stroke="#007BFF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.4"
      />
      {/* Highlighted "risky" lines */}
      <rect x="48" y="112" width="90" height="10" rx="3" fill="#fde8e8" stroke="#d64545" strokeWidth="1" opacity="0.9" />
      <rect x="48" y="128" width="60" height="10" rx="3" fill="#fff4d6" stroke="#c9a600" strokeWidth="1" opacity="0.9" />

      {/* Magnifying glass */}
      <circle cx="230" cy="78" r="36" fill="#fff" stroke="#007BFF" strokeWidth="2.5" />
      <circle cx="230" cy="78" r="22" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" opacity="0.7" />
      <path
        d="M256 104l28 28"
        stroke="#007BFF"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Check inside glass */}
      <path
        d="M218 78l6 6 12-14"
        stroke="#1f9d55"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Gold badge */}
      <circle cx="268" cy="40" r="16" fill="#FFD700" opacity="0.95" />
      <text
        x="268"
        y="45"
        textAnchor="middle"
        fill="#12151a"
        fontSize="12"
        fontWeight="700"
        fontFamily="system-ui,sans-serif"
      >
        %
      </text>
    </svg>
  );
}

export function PlagPrivacySvg({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden>
      <rect x="4" y="4" width="32" height="32" rx="10" fill="#eaf3ff" />
      <path
        d="M20 10l10 4v7c0 6-4.2 10.2-10 12-5.8-1.8-10-6-10-12v-7l10-4z"
        stroke="#007BFF"
        strokeWidth="1.75"
        strokeLinejoin="round"
        fill="#fff"
      />
      <path
        d="M16.5 20.5l2.5 2.5 5-5.5"
        stroke="#1f9d55"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlagScanSvg({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden>
      <rect x="4" y="4" width="32" height="32" rx="10" fill="#eaf3ff" />
      <rect x="11" y="10" width="18" height="20" rx="3" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M14 15h12M14 19h12M14 23h8" stroke="#007BFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <path d="M8 20h24" stroke="#FFD700" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function PlagScoreSvg({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden>
      <rect x="4" y="4" width="32" height="32" rx="10" fill="#eaf3ff" />
      <circle cx="20" cy="20" r="11" stroke="#007BFF" strokeWidth="2" fill="#fff" />
      <path
        d="M20 9a11 11 0 0 1 11 11"
        stroke="#1f9d55"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <text
        x="20"
        y="23"
        textAnchor="middle"
        fill="#0056b3"
        fontSize="9"
        fontWeight="700"
        fontFamily="system-ui,sans-serif"
      >
        92
      </text>
    </svg>
  );
}

export function PlagEmptySvg({ className = "mx-auto h-28 w-full max-w-[200px]" }) {
  return (
    <svg viewBox="0 0 200 120" className={className} fill="none" aria-hidden>
      <rect x="40" y="16" width="120" height="88" rx="10" fill="#f3f4f5" stroke="#e6e8eb" strokeWidth="1.5" />
      <path d="M58 36h84M58 50h84M58 64h56" stroke="#c5c9ce" strokeWidth="2" strokeLinecap="round" />
      <circle cx="100" cy="88" r="14" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M94 88l4 4 8-9" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
