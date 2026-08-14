/**
 * Responsive decorative FAQ illustration.
 * Scales from phones up; can sit beside FAQ list on larger screens.
 */
export default function FaqIllustration({ className = "" }) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[220px] sm:max-w-[260px] md:max-w-[280px] lg:max-w-[320px] ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 280 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full drop-shadow-sm"
        role="img"
      >
        <title>FAQ illustration</title>
        {/* Main card */}
        <rect x="24" y="40" width="200" height="240" rx="16" fill="#fff" stroke="#e6e8eb" strokeWidth="1.5" />
        <rect x="40" y="64" width="120" height="10" rx="5" fill="#eaf3ff" />
        <rect x="40" y="86" width="168" height="8" rx="4" fill="#f3f4f5" />
        <rect x="40" y="104" width="148" height="8" rx="4" fill="#f3f4f5" />
        <rect x="40" y="132" width="100" height="10" rx="5" fill="#eaf3ff" />
        <rect x="40" y="154" width="168" height="8" rx="4" fill="#f3f4f5" />
        <rect x="40" y="172" width="130" height="8" rx="4" fill="#f3f4f5" />
        <rect x="40" y="200" width="90" height="10" rx="5" fill="#eaf3ff" />
        <rect x="40" y="222" width="160" height="8" rx="4" fill="#f3f4f5" />

        {/* Help bubble */}
        <circle cx="210" cy="70" r="48" fill="#007BFF" opacity="0.12" />
        <circle cx="210" cy="70" r="32" fill="#007BFF" opacity="0.2" />
        <path d="M198 70h24M210 58v24" stroke="#007BFF" strokeWidth="3.5" strokeLinecap="round" />

        {/* Question mark accent */}
        <circle cx="72" cy="268" r="28" fill="#FFD700" opacity="0.25" />
        <path
          d="M64 268c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8"
          stroke="#c9a600"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M72 276v4" stroke="#c9a600" strokeWidth="2" strokeLinecap="round" />

        {/* Side note card */}
        <rect x="180" y="200" width="72" height="88" rx="12" fill="#fff" stroke="#e6e8eb" strokeWidth="1.5" />
        <path d="M196 228h40M196 244h28" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <circle cx="216" cy="268" r="10" fill="#eaf3ff" />
        <path d="M216 263v6M213 266h6" stroke="#007BFF" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
