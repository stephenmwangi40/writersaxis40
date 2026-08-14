/**
 * Decorative SVG illustrations for marketing pages.
 * Brand colors: blue #007BFF, gold #FFD700 / #c9a600, soft fills.
 */

export function HeroProcessSvg({ className = "h-40 w-full max-w-sm" }) {
  return (
    <svg viewBox="0 0 320 180" className={className} fill="none" aria-hidden>
      <rect x="8" y="24" width="88" height="120" rx="12" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" strokeOpacity="0.4" />
      <path d="M24 48h56M24 64h56M24 80h40" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <circle cx="52" cy="112" r="14" fill="#007BFF" opacity="0.15" />
      <path d="M44 112l6 6 12-14" stroke="#007BFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M108 84h28" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
      <path d="M128 76l12 8-12 8" fill="#FFD700" />
      <rect x="148" y="20" width="88" height="120" rx="12" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <circle cx="192" cy="56" r="18" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M184 56h16M192 48v16" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
      <path d="M164 96h48M164 112h36" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <path d="M248 84h20" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
      <path d="M260 76l12 8-12 8" fill="#FFD700" />
      <rect x="280" y="48" width="32" height="72" rx="8" fill="#007BFF" />
      <path d="M288 72h16M288 88h12" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
      <circle cx="296" cy="108" r="6" fill="#FFD700" />
    </svg>
  );
}

export function StepBriefSvg({ className = "h-14 w-14" }) {
  return (
    <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden>
      <rect x="8" y="6" width="32" height="42" rx="4" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M16 18h16M16 26h16M16 34h10" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" opacity="0.7" />
      <path d="M32 36l10-10 5 5-10 10-6 1.5 1.5-6.5z" fill="#FFD700" stroke="#c9a600" strokeWidth="1" />
    </svg>
  );
}

export function StepMatchSvg({ className = "h-14 w-14" }) {
  return (
    <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden>
      <circle cx="22" cy="22" r="10" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <circle cx="36" cy="28" r="10" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M18 22h8M22 18v8" stroke="#007BFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <path d="M32 28h8M36 24v8" stroke="#FFD700" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M14 44c4-8 24-8 28 0" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export function StepDraftSvg({ className = "h-14 w-14" }) {
  return (
    <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden>
      <rect x="10" y="10" width="28" height="36" rx="3" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M16 20h16M16 28h16M16 36h10" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" opacity="0.65" />
      <circle cx="40" cy="40" r="10" fill="#007BFF" />
      <path d="M36 40l3 3 6-7" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StepDeliverSvg({ className = "h-14 w-14" }) {
  return (
    <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden>
      <path d="M12 18h28v26a4 4 0 01-4 4H16a4 4 0 01-4-4V18z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M18 18V14a10 10 0 0120 0v4" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M22 32l5 5 10-12" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="42" cy="14" r="6" fill="#FFD700" />
    </svg>
  );
}

export function SamplesHeroSvg({ className = "h-36 w-full max-w-xs" }) {
  return (
    <svg viewBox="0 0 280 160" className={className} fill="none" aria-hidden>
      <rect x="20" y="20" width="100" height="120" rx="10" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.4" transform="rotate(-6 70 80)" />
      <rect x="70" y="16" width="100" height="120" rx="10" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M86 40h68M86 56h68M86 72h48" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <rect x="120" y="28" width="100" height="120" rx="10" fill="#007BFF" opacity="0.12" stroke="#007BFF" strokeWidth="1.4" transform="rotate(5 170 88)" />
      <circle cx="220" cy="40" r="14" fill="#FFD700" stroke="#c9a600" strokeWidth="1" />
      <path d="M214 40h12M220 34v12" stroke="#12151a" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <path d="M40 130c30-20 80-20 120 0" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function SampleCardIcon({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden>
      <rect x="6" y="4" width="22" height="30" rx="3" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.25" />
      <path d="M12 12h10M12 18h10M12 24h6" stroke="#007BFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <circle cx="30" cy="28" r="7" fill="#FFD700" />
      <path d="M27.5 28l2 2 4-4.5" stroke="#12151a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
    </svg>
  );
}

export function PricingHeroSvg({ className = "h-36 w-full max-w-xs" }) {
  return (
    <svg viewBox="0 0 280 150" className={className} fill="none" aria-hidden>
      <rect x="16" y="40" width="72" height="90" rx="10" fill="#fff" stroke="#e2e8f0" strokeWidth="1.5" />
      <rect x="28" y="56" width="48" height="8" rx="2" fill="#eaf3ff" />
      <rect x="28" y="72" width="36" height="6" rx="2" fill="#cbd5e1" />
      <rect x="28" y="110" width="48" height="10" rx="5" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1" />
      <rect x="104" y="20" width="72" height="110" rx="10" fill="#eaf3ff" stroke="#007BFF" strokeWidth="2" />
      <rect x="116" y="36" width="48" height="10" rx="2" fill="#007BFF" opacity="0.25" />
      <text x="140" y="72" textAnchor="middle" fill="#007BFF" fontSize="18" fontWeight="700" fontFamily="system-ui">$</text>
      <rect x="116" y="88" width="48" height="8" rx="2" fill="#007BFF" opacity="0.2" />
      <rect x="116" y="104" width="48" height="12" rx="6" fill="#007BFF" />
      <rect x="192" y="40" width="72" height="90" rx="10" fill="#fff" stroke="#e2e8f0" strokeWidth="1.5" />
      <rect x="204" y="56" width="48" height="8" rx="2" fill="#eaf3ff" />
      <circle cx="228" cy="90" r="14" fill="#FFD700" opacity="0.9" />
      <path d="M222 90h12M228 84v12" stroke="#12151a" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}

export function ShieldPaySvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <path d="M24 6l16 6v12c0 10-7 16-16 20C15 40 8 34 8 24V12l16-6z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M18 24l5 5 9-11" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TagPriceSvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <path d="M8 20L20 8h16l4 4v16L28 40 8 20z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="30" cy="16" r="4" fill="#FFD700" stroke="#c9a600" strokeWidth="1" />
    </svg>
  );
}

export function CalcSvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <rect x="10" y="6" width="28" height="36" rx="4" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <rect x="14" y="12" width="20" height="8" rx="2" fill="#fff" stroke="#007BFF" strokeWidth="1" opacity="0.8" />
      <circle cx="18" cy="28" r="2.5" fill="#007BFF" opacity="0.5" />
      <circle cx="24" cy="28" r="2.5" fill="#007BFF" opacity="0.5" />
      <circle cx="30" cy="28" r="2.5" fill="#FFD700" />
      <circle cx="18" cy="36" r="2.5" fill="#007BFF" opacity="0.5" />
      <circle cx="24" cy="36" r="2.5" fill="#007BFF" opacity="0.5" />
      <circle cx="30" cy="36" r="2.5" fill="#007BFF" opacity="0.5" />
    </svg>
  );
}

export function FaqHeroSvg({ className = "h-36 w-full max-w-xs" }) {
  return (
    <svg viewBox="0 0 280 150" className={className} fill="none" aria-hidden>
      <circle cx="140" cy="70" r="48" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" strokeOpacity="0.4" />
      <text x="140" y="88" textAnchor="middle" fill="#007BFF" fontSize="56" fontWeight="700" fontFamily="Georgia, serif">?</text>
      <rect x="20" y="30" width="70" height="28" rx="14" fill="#fff" stroke="#007BFF" strokeWidth="1.25" />
      <path d="M34 44h42" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <rect x="190" y="24" width="70" height="28" rx="14" fill="#007BFF" opacity="0.12" stroke="#007BFF" strokeWidth="1.25" />
      <path d="M204 38h42" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <rect x="40" y="100" width="80" height="28" rx="14" fill="#fff" stroke="#e2e8f0" strokeWidth="1.25" />
      <path d="M54 114h52" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <circle cx="230" cy="110" r="18" fill="#FFD700" />
      <path d="M224 110l4 4 8-9" stroke="#12151a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
    </svg>
  );
}

export function ChatBubbleSvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <path d="M8 12a6 6 0 016-6h20a6 6 0 016 6v16a6 6 0 01-6 6H18l-8 8V12z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <circle cx="18" cy="20" r="2" fill="#007BFF" />
      <circle cx="24" cy="20" r="2" fill="#007BFF" />
      <circle cx="30" cy="20" r="2" fill="#FFD700" />
    </svg>
  );
}

export function ClockSvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <circle cx="24" cy="24" r="16" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M24 14v11l7 4" stroke="#007BFF" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="2.5" fill="#FFD700" />
    </svg>
  );
}

export function ContactHeroSvg({ className = "h-40 w-full max-w-sm" }) {
  return (
    <svg viewBox="0 0 300 170" className={className} fill="none" aria-hidden>
      <rect x="40" y="30" width="160" height="110" rx="12" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M40 50l80 48 80-48" stroke="#007BFF" strokeWidth="1.5" strokeLinejoin="round" opacity="0.5" />
      <path d="M40 140l70-50M200 140l-70-50" stroke="#007BFF" strokeWidth="1.25" opacity="0.35" />
      <circle cx="240" cy="50" r="28" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M228 50h24M240 38v24" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <circle cx="240" cy="120" r="22" fill="#FFD700" opacity="0.95" />
      <path d="M232 120h16M240 112v16" stroke="#12151a" strokeWidth="1.75" strokeLinecap="round" opacity="0.45" />
      <path d="M210 90c8 12 22 18 36 14" stroke="#007BFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

export function MailSvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <rect x="6" y="12" width="36" height="26" rx="4" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M6 16l18 12 18-12" stroke="#007BFF" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="38" cy="12" r="6" fill="#FFD700" />
    </svg>
  );
}

export function HoursSvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <rect x="10" y="8" width="28" height="32" rx="4" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M16 4v6M32 4v6" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 18h28" stroke="#007BFF" strokeWidth="1.25" opacity="0.4" />
      <circle cx="24" cy="30" r="6" fill="#FFD700" />
      <path d="M24 27v4l3 2" stroke="#12151a" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function ReplySvg({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <path d="M14 22c0-8 6-14 16-14h4" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
      <path d="M28 4l6 4-6 4" fill="#007BFF" />
      <rect x="8" y="22" width="28" height="18" rx="4" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M14 30h16M14 36h10" stroke="#007BFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <circle cx="36" cy="36" r="6" fill="#FFD700" />
    </svg>
  );
}

/** About page — team / craft */
export function AboutTeamSvg({ className = "h-40 w-full max-w-sm mx-auto" }) {
  return (
    <svg viewBox="0 0 320 180" className={className} fill="none" aria-hidden>
      <rect x="20" y="40" width="100" height="110" rx="12" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <circle cx="70" cy="78" r="22" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M58 78h24M70 66v24" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <path d="M40 140c8-16 52-16 60 0" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <rect x="140" y="28" width="160" height="124" rx="14" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M158 52h100M158 72h100M158 92h72" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
      <rect x="158" y="112" width="64" height="22" rx="6" fill="#007BFF" />
      <path d="M170 123h40" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="280" cy="48" r="14" fill="#FFD700" />
      <path d="M274 48h12M280 42v12" stroke="#12151a" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}

export function AboutMissionSvg({ className = "h-28 w-28 mx-auto" }) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden>
      <circle cx="48" cy="48" r="40" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <circle cx="48" cy="48" r="24" stroke="#007BFF" strokeWidth="1.5" opacity="0.5" />
      <circle cx="48" cy="48" r="8" fill="#FFD700" />
      <path d="M48 20v8M48 68v8M20 48h8M68 48h8" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function AboutTrustSvg({ className = "h-28 w-28 mx-auto" }) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden>
      <path d="M48 12l28 12v24c0 18-12 32-28 36-16-4-28-18-28-36V24l28-12z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M36 48l8 8 16-18" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AboutSpeedSvg({ className = "h-28 w-28 mx-auto" }) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden>
      <rect x="14" y="24" width="68" height="48" rx="10" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M28 48h20" stroke="#007BFF" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M44 40l12 8-12 8" fill="#FFD700" stroke="#c9a600" strokeWidth="1" />
      <circle cx="68" cy="48" r="6" fill="#007BFF" />
    </svg>
  );
}

/** Privacy page */
export function PrivacyShieldSvg({ className = "h-40 w-full max-w-sm mx-auto" }) {
  return (
    <svg viewBox="0 0 320 180" className={className} fill="none" aria-hidden>
      <path d="M160 24l72 28v40c0 44-32 72-72 80-40-8-72-36-72-80V52l72-28z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="2" />
      <path d="M128 92l20 20 40-44" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="250" cy="50" r="18" fill="#FFD700" opacity="0.9" />
      <path d="M244 50h12M250 44v12" stroke="#12151a" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      <rect x="40" y="130" width="48" height="28" rx="6" fill="#fff" stroke="#007BFF" strokeWidth="1.25" opacity="0.8" />
      <path d="M48 140h32M48 148h20" stroke="#007BFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export function PrivacyLockSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <rect x="14" y="28" width="36" height="28" rx="6" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M22 28V20a10 10 0 0120 0v8" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="40" r="5" fill="#FFD700" />
      <path d="M32 44v6" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PrivacyDataSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <ellipse cx="32" cy="18" rx="18" ry="8" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M14 18v12c0 4.4 8 8 18 8s18-3.6 18-8V18" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M14 30v12c0 4.4 8 8 18 8s18-3.6 18-8V30" stroke="#007BFF" strokeWidth="1.5" />
      <circle cx="48" cy="48" r="10" fill="#FFD700" />
      <path d="M44 48l3 3 6-7" stroke="#12151a" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
    </svg>
  );
}

export function PrivacyEyeSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <path d="M8 32c8-14 20-20 24-20s16 6 24 20c-8 14-20 20-24 20S16 46 8 32z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <circle cx="32" cy="32" r="10" fill="#fff" stroke="#007BFF" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="4" fill="#007BFF" />
    </svg>
  );
}

/** Terms page */
export function TermsDocSvg({ className = "h-40 w-full max-w-sm mx-auto" }) {
  return (
    <svg viewBox="0 0 320 180" className={className} fill="none" aria-hidden>
      <rect x="60" y="16" width="140" height="148" rx="12" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M80 44h100M80 64h100M80 84h72M80 104h88" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <rect x="80" y="128" width="56" height="18" rx="5" fill="#007BFF" />
      <path d="M90 137h36" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <rect x="180" y="40" width="100" height="110" rx="10" fill="#fff" stroke="#007BFF" strokeWidth="1.5" transform="rotate(6 230 95)" />
      <path d="M198 70h60M198 90h48" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <circle cx="250" cy="130" r="16" fill="#FFD700" />
      <path d="M244 130l4 4 8-10" stroke="#12151a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
    </svg>
  );
}

export function TermsBalanceSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <path d="M32 12v36" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 20h32" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 20l-8 16h16l-8-16z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M48 20l-8 16h16l-8-16z" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <rect x="24" y="48" width="16" height="6" rx="2" fill="#FFD700" />
    </svg>
  );
}

export function TermsHandshakeSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <path d="M12 36c4-8 12-12 20-10 4 1 8 4 12 4s8-3 12-4c6-2 12 2 14 10" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 40c6 8 18 10 28 2" stroke="#FFD700" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="18" cy="28" r="8" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
      <circle cx="46" cy="28" r="8" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.5" />
    </svg>
  );
}

export function TermsCheckSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <rect x="10" y="8" width="36" height="48" rx="5" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M18 22h20M18 32h20M18 42h12" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" opacity="0.5" />
      <circle cx="46" cy="46" r="12" fill="#007BFF" />
      <path d="M40 46l4 4 8-10" stroke="#fff" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PoliciesHeroSvg({ className = "h-40 w-full max-w-sm mx-auto" }) {
  return (
    <svg viewBox="0 0 320 180" className={className} fill="none" aria-hidden>
      <rect x="40" y="28" width="140" height="124" rx="14" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M60 52h100M60 68h80M60 84h90M60 100h70" stroke="#007BFF" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <rect x="60" y="118" width="48" height="10" rx="5" fill="#007BFF" opacity="0.25" />
      <circle cx="220" cy="70" r="42" fill="#fff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M220 48v28l18 10" stroke="#007BFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M200 130h80" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
      <path d="M268 122l12 8-12 8" fill="#FFD700" />
      <rect x="190" y="140" width="70" height="18" rx="6" fill="#007BFF" />
      <path d="M202 149h46" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

export function PoliciesEscrowSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <rect x="12" y="20" width="40" height="32" rx="6" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M20 20v-4a12 12 0 0124 0v4" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="32" cy="36" r="6" fill="#007BFF" opacity="0.2" stroke="#007BFF" strokeWidth="1.5" />
      <path d="M32 33v6M29 36h6" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" />
      <rect x="24" y="48" width="16" height="4" rx="2" fill="#FFD700" />
    </svg>
  );
}

export function PoliciesRevisionSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <rect x="14" y="10" width="28" height="36" rx="4" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M20 20h16M20 28h16M20 36h10" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" opacity="0.5" />
      <path d="M42 34a12 12 0 11-4.5-9.2" stroke="#FFD700" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M38 22l4 3-1 5" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PoliciesConductSvg({ className = "h-24 w-24 mx-auto" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <circle cx="32" cy="22" r="10" fill="#eaf3ff" stroke="#007BFF" strokeWidth="1.75" />
      <path d="M14 52c2-12 12-18 18-18s16 6 18 18" stroke="#007BFF" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="48" cy="40" r="10" fill="#007BFF" />
      <path d="M43 40l3.5 3.5 7-8" stroke="#fff" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
