/**
 * Custom SVG illustrations for each service category.
 * No stock photos — pure vector art, unique per craft.
 */
import { useId } from "react";

const bg = {
  science: ["#e0f2fe", "#bae6fd"],
  business: ["#fef3c7", "#fde68a"],
  health: ["#dcfce7", "#bbf7d0"],
  social: ["#f3e8ff", "#e9d5ff"],
  humanities: ["#ffedd5", "#fed7aa"],
  arts: ["#fce7f3", "#fbcfe8"],
  education: ["#e0e7ff", "#c7d2fe"],
  politics: ["#e2e8f0", "#cbd5e1"],
  religion: ["#fef9c3", "#fef08a"],
  academic: ["#dbeafe", "#bfdbfe"],
};

function Frame({ colors, children }) {
  const uid = useId().replace(/:/g, "");
  const gid = `sg-${uid}`;
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${gid})`} />
      <g opacity="0.2" fill="#0f172a">
        {Array.from({ length: 8 }).map((_, i) =>
          Array.from({ length: 4 }).map((_, j) => (
            <circle key={`${i}-${j}`} cx={20 + i * 40} cy={20 + j * 45} r="1.2" />
          ))
        )}
      </g>
      {children}
    </svg>
  );
}

export function ServiceIconScience() {
  return (
    <Frame colors={bg.science}>
      <g transform="translate(40,28)">
        {/* flask */}
        <path d="M70 20 v40 c0 28 22 50 50 50 s50-22 50-50 V20" fill="none" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
        <path d="M70 20 h100" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="120" cy="95" rx="32" ry="14" fill="#38bdf8" opacity="0.7" />
        <circle cx="105" cy="88" r="5" fill="#fff" />
        <circle cx="128" cy="92" r="3.5" fill="#fff" opacity="0.8" />
        {/* formula */}
        <text x="200" y="55" fontFamily="Segoe UI,sans-serif" fontSize="22" fontWeight="700" fill="#0c4a6e">Σ</text>
        <text x="200" y="85" fontFamily="Segoe UI,sans-serif" fontSize="16" fill="#0369a1">x²</text>
        <path d="M195 100 h40" stroke="#0284c7" strokeWidth="2" />
        <circle cx="50" cy="130" r="8" fill="#7dd3fc" />
        <circle cx="230" cy="35" r="6" fill="#0ea5e9" opacity="0.5" />
      </g>
    </Frame>
  );
}

export function ServiceIconBusiness() {
  return (
    <Frame colors={bg.business}>
      <g transform="translate(30,30)">
        {/* chart bars */}
        <rect x="30" y="90" width="28" height="50" rx="4" fill="#d97706" />
        <rect x="70" y="60" width="28" height="80" rx="4" fill="#f59e0b" />
        <rect x="110" y="35" width="28" height="105" rx="4" fill="#b45309" />
        <rect x="150" y="50" width="28" height="90" rx="4" fill="#fbbf24" />
        {/* trend line */}
        <path d="M25 100 L65 70 L105 40 L145 55 L185 25" fill="none" stroke="#92400e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="185" cy="25" r="6" fill="#92400e" />
        {/* coin */}
        <circle cx="230" cy="100" r="28" fill="#fcd34d" stroke="#b45309" strokeWidth="3" />
        <text x="222" y="108" fontFamily="Georgia,serif" fontSize="22" fontWeight="700" fill="#92400e">$</text>
      </g>
    </Frame>
  );
}

export function ServiceIconHealth() {
  return (
    <Frame colors={bg.health}>
      <g transform="translate(50,25)">
        {/* cross */}
        <rect x="85" y="20" width="40" height="120" rx="8" fill="#16a34a" />
        <rect x="45" y="60" width="120" height="40" rx="8" fill="#22c55e" />
        {/* heartbeat */}
        <path d="M10 140 L40 140 L55 100 L75 160 L95 80 L115 140 L220 140" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="200" cy="40" r="12" fill="#86efac" opacity="0.8" />
      </g>
    </Frame>
  );
}

export function ServiceIconSocial() {
  return (
    <Frame colors={bg.social}>
      <g transform="translate(40,35)">
        {/* people circles */}
        <circle cx="60" cy="50" r="28" fill="#a78bfa" />
        <circle cx="60" cy="50" r="12" fill="#ede9fe" />
        <circle cx="130" cy="45" r="32" fill="#7c3aed" />
        <circle cx="130" cy="45" r="14" fill="#f5f3ff" />
        <circle cx="200" cy="55" r="26" fill="#c4b5fd" />
        <circle cx="200" cy="55" r="11" fill="#ede9fe" />
        {/* connection lines */}
        <path d="M88 55 H98 M162 50 H174" stroke="#5b21b6" strokeWidth="3" strokeLinecap="round" />
        {/* thought bubble */}
        <ellipse cx="130" cy="120" rx="50" ry="22" fill="#ddd6fe" />
        <circle cx="95" cy="105" r="6" fill="#ddd6fe" />
        <circle cx="85" cy="95" r="3.5" fill="#ddd6fe" />
      </g>
    </Frame>
  );
}

export function ServiceIconHumanities() {
  return (
    <Frame colors={bg.humanities}>
      <g transform="translate(35,20)">
        {/* open book */}
        <path d="M125 40 Q60 55 40 140 Q100 120 125 130 Z" fill="#fdba74" stroke="#c2410c" strokeWidth="2.5" />
        <path d="M125 40 Q190 55 210 140 Q150 120 125 130 Z" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.5" />
        <path d="M125 40 V130" stroke="#9a3412" strokeWidth="2" />
        {/* lines of text */}
        <path d="M70 75 h35 M65 90 h40 M60 105 h42" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <path d="M145 75 h35 M150 90 h40 M155 105 h35" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        {/* quill */}
        <path d="M230 30 L210 110" stroke="#7c2d12" strokeWidth="3" strokeLinecap="round" />
        <path d="M230 30 Q245 35 240 50 Q225 40 230 30" fill="#ea580c" />
      </g>
    </Frame>
  );
}

export function ServiceIconArts() {
  return (
    <Frame colors={bg.arts}>
      <g transform="translate(30,25)">
        {/* palette */}
        <ellipse cx="100" cy="95" rx="70" ry="55" fill="#f9a8d4" stroke="#be185d" strokeWidth="3" />
        <circle cx="70" cy="80" r="12" fill="#ef4444" />
        <circle cx="100" cy="70" r="12" fill="#3b82f6" />
        <circle cx="130" cy="80" r="12" fill="#22c55e" />
        <circle cx="85" cy="110" r="12" fill="#eab308" />
        <circle cx="120" cy="110" r="12" fill="#a855f7" />
        <ellipse cx="145" cy="100" rx="14" ry="10" fill="#fce7f3" />
        {/* camera / frame */}
        <rect x="190" y="40" width="70" height="55" rx="6" fill="#831843" />
        <rect x="200" y="50" width="50" height="35" rx="3" fill="#fbcfe8" />
        <circle cx="225" cy="67" r="12" fill="#be185d" opacity="0.4" />
      </g>
    </Frame>
  );
}

export function ServiceIconEducation() {
  return (
    <Frame colors={bg.education}>
      <g transform="translate(40,30)">
        {/* graduation cap */}
        <path d="M120 55 L20 90 L120 125 L220 90 Z" fill="#4f46e5" />
        <path d="M120 55 L220 90 L120 100 Z" fill="#6366f1" />
        <rect x="185" y="90" width="6" height="40" fill="#312e81" />
        <circle cx="188" cy="135" r="8" fill="#818cf8" />
        {/* diploma */}
        <rect x="60" y="130" width="70" height="28" rx="3" fill="#e0e7ff" stroke="#4338ca" strokeWidth="2" />
        <path d="M70 140 h50 M70 148 h35" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" />
      </g>
    </Frame>
  );
}

export function ServiceIconPolitics() {
  return (
    <Frame colors={bg.politics}>
      <g transform="translate(45,20)">
        {/* scales of justice */}
        <line x1="120" y1="30" x2="120" y2="150" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
        <line x1="50" y1="55" x2="190" y2="55" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 55 L35 100 Q50 115 65 100 Z" fill="#64748b" opacity="0.85" />
        <path d="M190 55 L175 100 Q190 115 205 100 Z" fill="#64748b" opacity="0.85" />
        <circle cx="120" cy="30" r="10" fill="#0f172a" />
        <rect x="95" y="148" width="50" height="10" rx="3" fill="#1e293b" />
        {/* globe hint */}
        <circle cx="230" cy="120" r="22" fill="none" stroke="#475569" strokeWidth="3" />
        <ellipse cx="230" cy="120" rx="10" ry="22" fill="none" stroke="#64748b" strokeWidth="2" />
        <line x1="208" y1="120" x2="252" y2="120" stroke="#64748b" strokeWidth="2" />
      </g>
    </Frame>
  );
}

export function ServiceIconReligion() {
  return (
    <Frame colors={bg.religion}>
      <g transform="translate(50,20)">
        {/* open pages / light */}
        <circle cx="120" cy="70" r="45" fill="#fde047" opacity="0.55" />
        <circle cx="120" cy="70" r="28" fill="#facc15" opacity="0.45" />
        {/* book */}
        <path d="M120 90 Q50 100 40 150 H200 Q190 100 120 90" fill="#fef08a" stroke="#a16207" strokeWidth="2.5" />
        <path d="M120 90 V150" stroke="#a16207" strokeWidth="2" />
        {/* rays */}
        <g stroke="#ca8a04" strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
          <line x1="120" y1="15" x2="120" y2="28" />
          <line x1="75" y1="30" x2="85" y2="40" />
          <line x1="165" y1="30" x2="155" y2="40" />
          <line x1="55" y1="60" x2="68" y2="65" />
          <line x1="185" y1="60" x2="172" y2="65" />
        </g>
      </g>
    </Frame>
  );
}

export function ServiceIconAcademic() {
  return (
    <Frame colors={bg.academic}>
      <g transform="translate(25,25)">
        {/* document stack */}
        <rect x="40" y="50" width="90" height="110" rx="6" fill="#93c5fd" transform="rotate(-6 85 105)" />
        <rect x="55" y="40" width="90" height="110" rx="6" fill="#60a5fa" transform="rotate(-2 100 95)" />
        <rect x="70" y="30" width="90" height="110" rx="6" fill="#fff" stroke="#2563eb" strokeWidth="2.5" />
        <path d="M85 55 h60 M85 70 h55 M85 85 h60 M85 100 h40" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        {/* pencil */}
        <g transform="translate(180,40) rotate(35)">
          <rect x="0" y="0" width="16" height="90" rx="2" fill="#fbbf24" />
          <path d="M0 90 L8 110 L16 90 Z" fill="#78716c" />
          <rect x="0" y="0" width="16" height="12" fill="#ef4444" />
        </g>
      </g>
    </Frame>
  );
}

const MAP = {
  "science-technical": ServiceIconScience,
  business: ServiceIconBusiness,
  health: ServiceIconHealth,
  "social-sciences": ServiceIconSocial,
  humanities: ServiceIconHumanities,
  "arts-media": ServiceIconArts,
  education: ServiceIconEducation,
  "politics-law": ServiceIconPolitics,
  religion: ServiceIconReligion,
  "academic-writing": ServiceIconAcademic,
};

/** Render the illustration for a service category id */
export default function ServiceIllustration({ id, className = "" }) {
  const Comp = MAP[id] || ServiceIconAcademic;
  return (
    <div className={`overflow-hidden ${className}`}>
      <Comp />
    </div>
  );
}
