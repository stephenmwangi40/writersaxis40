/** Twelve cartoon-style customer avatars (SVG). Default: ocean / Sunny. */
export const DEFAULT_AVATAR_ID = "ocean";

export const CUSTOMER_AVATARS = [
  {
    id: "ocean",
    label: "Sunny",
    color: "#38bdf8",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#7dd3fc"/>
      <ellipse cx="40" cy="70" rx="28" ry="18" fill="#0ea5e9"/>
      <circle cx="40" cy="36" r="22" fill="#fed7aa"/>
      <ellipse cx="40" cy="18" rx="20" ry="12" fill="#fbbf24"/>
      <circle cx="32" cy="34" r="3.2" fill="#1e293b"/>
      <circle cx="48" cy="34" r="3.2" fill="#1e293b"/>
      <circle cx="33" cy="33" r="1" fill="#fff"/>
      <circle cx="49" cy="33" r="1" fill="#fff"/>
      <path d="M33 44c2.5 3.5 11.5 3.5 14 0" stroke="#e11d48" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="26" cy="40" r="3.5" fill="#fb7185" opacity=".7"/>
      <circle cx="54" cy="40" r="3.5" fill="#fb7185" opacity=".7"/>
    </svg>`,
  },
  {
    id: "forest",
    label: "Leaf",
    color: "#34d399",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#6ee7b7"/>
      <ellipse cx="40" cy="72" rx="26" ry="16" fill="#059669"/>
      <circle cx="40" cy="38" r="21" fill="#fde68a"/>
      <path d="M22 28c6-14 30-14 36 0-4-8-12-12-18-12s-14 4-18 12z" fill="#16a34a"/>
      <path d="M28 22c4-6 20-6 24 0" stroke="#15803d" stroke-width="1.5" fill="none"/>
      <circle cx="33" cy="37" r="3.5" fill="#14532d"/>
      <circle cx="47" cy="37" r="3.5" fill="#14532d"/>
      <circle cx="34.2" cy="35.8" r="1.1" fill="#fff"/>
      <circle cx="48.2" cy="35.8" r="1.1" fill="#fff"/>
      <path d="M34 46c2 2.8 10 2.8 12 0" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>
      <path d="M40 40v4" stroke="#d97706" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "sunset",
    label: "Spark",
    color: "#fb923c",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#fdba74"/>
      <ellipse cx="40" cy="72" rx="27" ry="16" fill="#ea580c"/>
      <circle cx="40" cy="37" r="21" fill="#ffedd5"/>
      <path d="M20 32c2-16 38-16 40 0-8-10-32-10-40 0z" fill="#c2410c"/>
      <path d="M24 30c8-8 24-8 32 0" stroke="#9a3412" stroke-width="1.2" fill="none"/>
      <circle cx="32" cy="36" r="3.3" fill="#431407"/>
      <circle cx="48" cy="36" r="3.3" fill="#431407"/>
      <path d="M30 35.5c1.2-2 3-2 4 0" stroke="#431407" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M46 35.5c1.2-2 3-2 4 0" stroke="#431407" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M34 45c3 3.5 9 3.5 12 0" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="25" cy="41" r="3.2" fill="#fb7185" opacity=".65"/>
      <circle cx="55" cy="41" r="3.2" fill="#fb7185" opacity=".65"/>
    </svg>`,
  },
  {
    id: "violet",
    label: "Nova",
    color: "#a78bfa",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#c4b5fd"/>
      <ellipse cx="40" cy="72" rx="26" ry="15" fill="#7c3aed"/>
      <circle cx="40" cy="38" r="20" fill="#f5d0fe"/>
      <path d="M22 34c4-18 32-18 36 0-6-12-30-12-36 0z" fill="#6d28d9"/>
      <path d="M30 16l3 7 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1 3-7z" fill="#fde047"/>
      <circle cx="33" cy="38" r="3.4" fill="#4c1d95"/>
      <circle cx="47" cy="38" r="3.4" fill="#4c1d95"/>
      <circle cx="34.3" cy="36.8" r="1.1" fill="#fff"/>
      <circle cx="48.3" cy="36.8" r="1.1" fill="#fff"/>
      <path d="M35 47c2.5 2.2 7.5 2.2 10 0" stroke="#db2777" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "rose",
    label: "Blush",
    color: "#fb7185",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#fda4af"/>
      <ellipse cx="40" cy="72" rx="27" ry="16" fill="#e11d48"/>
      <circle cx="40" cy="37" r="21" fill="#fecdd3"/>
      <path d="M18 36c8-20 36-20 44 0-10-14-34-14-44 0z" fill="#be123c"/>
      <circle cx="28" cy="22" r="5" fill="#fb7185"/>
      <circle cx="52" cy="22" r="5" fill="#fb7185"/>
      <circle cx="32" cy="36" r="3.3" fill="#881337"/>
      <circle cx="48" cy="36" r="3.3" fill="#881337"/>
      <path d="M30.5 35c1.5-2.2 3.5-2.2 5 0" stroke="#881337" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M44.5 35c1.5-2.2 3.5-2.2 5 0" stroke="#881337" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M34 46c3 3 9 3 12 0" stroke="#9f1239" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="26" cy="42" r="3.5" fill="#fb7185"/>
      <circle cx="54" cy="42" r="3.5" fill="#fb7185"/>
    </svg>`,
  },
  {
    id: "slate",
    label: "Cool",
    color: "#94a3b8",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#cbd5e1"/>
      <ellipse cx="40" cy="72" rx="26" ry="15" fill="#475569"/>
      <circle cx="40" cy="38" r="20" fill="#e2e8f0"/>
      <path d="M23 32c5-14 29-14 34 0-5-9-29-9-34 0z" fill="#1e293b"/>
      <rect x="24" y="32" width="32" height="6" rx="2" fill="#0f172a"/>
      <rect x="26" y="33.5" width="10" height="3" rx="1" fill="#38bdf8" opacity=".8"/>
      <circle cx="33" cy="40" r="2.8" fill="#0f172a"/>
      <circle cx="47" cy="40" r="2.8" fill="#0f172a"/>
      <path d="M36 48c2 1.6 6 1.6 8 0" stroke="#334155" stroke-width="2" stroke-linecap="round"/>
      <path d="M40 43v2.5" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "mint",
    label: "Mint",
    color: "#2dd4bf",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#5eead4"/>
      <ellipse cx="40" cy="72" rx="26" ry="16" fill="#0d9488"/>
      <circle cx="40" cy="37" r="21" fill="#ccfbf1"/>
      <path d="M22 30c5-14 31-14 36 0-5-10-31-10-36 0z" fill="#14b8a6"/>
      <circle cx="32" cy="36" r="3.2" fill="#134e4a"/>
      <circle cx="48" cy="36" r="3.2" fill="#134e4a"/>
      <circle cx="33.2" cy="34.8" r="1" fill="#fff"/>
      <circle cx="49.2" cy="34.8" r="1" fill="#fff"/>
      <path d="M34 46c2.5 2.8 9.5 2.8 12 0" stroke="#0f766e" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M28 22c4-3 8-1 12 2 4-3 8-5 12-2" stroke="#99f6e4" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "amber",
    label: "Amber",
    color: "#fbbf24",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#fcd34d"/>
      <ellipse cx="40" cy="72" rx="27" ry="16" fill="#d97706"/>
      <circle cx="40" cy="37" r="21" fill="#fef3c7"/>
      <path d="M20 34c6-16 34-16 40 0-8-12-32-12-40 0z" fill="#b45309"/>
      <circle cx="32" cy="36" r="3.3" fill="#78350f"/>
      <circle cx="48" cy="36" r="3.3" fill="#78350f"/>
      <path d="M34 45c2.5 3 9.5 3 12 0" stroke="#92400e" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M40 14l2 6 6 1-4.5 4 1.5 6-5-3-5 3 1.5-6-4.5-4 6-1 2-6z" fill="#fef08a"/>
    </svg>`,
  },
  {
    id: "indigo",
    label: "Indigo",
    color: "#818cf8",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#a5b4fc"/>
      <ellipse cx="40" cy="72" rx="26" ry="15" fill="#4f46e5"/>
      <circle cx="40" cy="38" r="20" fill="#e0e7ff"/>
      <path d="M22 32c5-15 31-15 36 0-6-11-30-11-36 0z" fill="#3730a3"/>
      <circle cx="33" cy="38" r="3.2" fill="#312e81"/>
      <circle cx="47" cy="38" r="3.2" fill="#312e81"/>
      <circle cx="34.2" cy="36.8" r="1" fill="#fff"/>
      <circle cx="48.2" cy="36.8" r="1" fill="#fff"/>
      <path d="M35 47c2 2 8 2 10 0" stroke="#4338ca" stroke-width="2" stroke-linecap="round"/>
      <rect x="28" y="28" width="24" height="4" rx="1" fill="#1e1b4b" opacity=".5"/>
    </svg>`,
  },
  {
    id: "coral",
    label: "Coral",
    color: "#f97316",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#fdba74"/>
      <ellipse cx="40" cy="72" rx="27" ry="16" fill="#ea580c"/>
      <circle cx="40" cy="37" r="21" fill="#ffedd5"/>
      <path d="M21 33c5-15 33-15 38 0-7-11-31-11-38 0z" fill="#c2410c"/>
      <circle cx="32" cy="36" r="3.2" fill="#7c2d12"/>
      <circle cx="48" cy="36" r="3.2" fill="#7c2d12"/>
      <path d="M34 46c2.5 2.8 9.5 2.8 12 0" stroke="#9a3412" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M26 24c3 2 6 0 8-2 3 3 7 4 10 2" stroke="#fb923c" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <circle cx="25" cy="42" r="3" fill="#fb923c" opacity=".7"/>
      <circle cx="55" cy="42" r="3" fill="#fb923c" opacity=".7"/>
    </svg>`,
  },
  {
    id: "sky",
    label: "Sky",
    color: "#0ea5e9",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#7dd3fc"/>
      <ellipse cx="40" cy="72" rx="26" ry="15" fill="#0284c7"/>
      <circle cx="40" cy="38" r="20" fill="#e0f2fe"/>
      <path d="M22 31c5-14 31-14 36 0-5-10-31-10-36 0z" fill="#0369a1"/>
      <circle cx="33" cy="37" r="3.1" fill="#0c4a6e"/>
      <circle cx="47" cy="37" r="3.1" fill="#0c4a6e"/>
      <circle cx="34.2" cy="35.8" r="1" fill="#fff"/>
      <circle cx="48.2" cy="35.8" r="1" fill="#fff"/>
      <path d="M35 46c2 2.2 8 2.2 10 0" stroke="#0369a1" stroke-width="2" stroke-linecap="round"/>
      <path d="M18 20c6 2 10-2 14 1 4-4 10-2 14 1" stroke="#bae6fd" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "plum",
    label: "Plum",
    color: "#c084fc",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="40" fill="#d8b4fe"/>
      <ellipse cx="40" cy="72" rx="26" ry="15" fill="#9333ea"/>
      <circle cx="40" cy="38" r="20" fill="#f3e8ff"/>
      <path d="M22 33c5-15 31-15 36 0-6-11-30-11-36 0z" fill="#7e22ce"/>
      <circle cx="33" cy="38" r="3.2" fill="#581c87"/>
      <circle cx="47" cy="38" r="3.2" fill="#581c87"/>
      <circle cx="34.2" cy="36.8" r="1" fill="#fff"/>
      <circle cx="48.2" cy="36.8" r="1" fill="#fff"/>
      <path d="M35 47c2 2 8 2 10 0" stroke="#a21caf" stroke-width="2" stroke-linecap="round"/>
      <circle cx="40" cy="20" r="4" fill="#f0abfc"/>
      <circle cx="28" cy="24" r="2.5" fill="#e879f9" opacity=".8"/>
      <circle cx="52" cy="24" r="2.5" fill="#e879f9" opacity=".8"/>
    </svg>`,
  },
];

export function avatarById(id) {
  return CUSTOMER_AVATARS.find((a) => a.id === id) || CUSTOMER_AVATARS[0];
}

export function avatarDataUri(id) {
  const a = avatarById(id || DEFAULT_AVATAR_ID);
  return `data:image/svg+xml;utf8,${encodeURIComponent(a.svg)}`;
}
