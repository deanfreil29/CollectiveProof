export function BpSnapshotGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="A line of blood pressure readings rising and falling through the day around a band of normal variation.">
      <rect x="8" y="24" width="144" height="24" rx="12" fill="#e7ebe3" />
      <path
        d="M12 44 L32 30 L52 40 L72 22 L92 38 L112 28 L132 46 L150 34"
        fill="none"
        stroke="#5c6756"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="32" cy="30" r="4" fill="#fff" stroke="#e0a106" strokeWidth="2" />
      <circle cx="72" cy="22" r="4" fill="#fff" stroke="#e0a106" strokeWidth="2" />
      <circle cx="112" cy="28" r="4" fill="#fff" stroke="#e0a106" strokeWidth="2" />
      <circle cx="132" cy="46" r="4" fill="#fff" stroke="#e0a106" strokeWidth="2" />
    </svg>
  );
}

export function BpCuffGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="An upper arm with a blood pressure cuff connected to a home monitor.">
      <path d="M14 26 h60 a10 10 0 0 1 0 20 h-60 z" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="1.8" />
      <rect x="30" y="20" width="30" height="32" rx="6" fill="#7d8a74" />
      <rect x="36" y="26" width="18" height="4" rx="2" fill="#c5cebe" />
      <path d="M60 36 C 80 36, 86 58, 104 54" fill="none" stroke="#5c6756" strokeWidth="2" strokeLinecap="round" />
      <rect x="104" y="18" width="44" height="40" rx="8" fill="#fff" stroke="#5c6756" strokeWidth="1.8" />
      <rect x="112" y="26" width="28" height="12" rx="3" fill="#e7ebe3" />
      <circle cx="126" cy="48" r="4" fill="#e0a106" />
    </svg>
  );
}

export function OfficeHomeGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="A clinic building beside a house, for office and home blood pressure readings.">
      <rect x="12" y="20" width="48" height="40" rx="4" fill="#e7ebe3" stroke="#5c6756" strokeWidth="1.8" />
      <rect x="31" y="28" width="10" height="22" rx="1.5" fill="#c2410c" />
      <rect x="25" y="34" width="22" height="10" rx="1.5" fill="#c2410c" />
      <path d="M70 40 h20" stroke="#5c6756" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />
      <path d="M100 36 L124 16 L148 36" fill="none" stroke="#5c6756" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="104" y="34" width="40" height="26" rx="3" fill="#e7ebe3" stroke="#5c6756" strokeWidth="1.8" />
      <rect x="118" y="44" width="12" height="16" rx="1.5" fill="#7d8a74" />
    </svg>
  );
}

export function OrganGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="A heart beside a kidney, organs that long-term high blood pressure can affect.">
      <path
        d="M46 60 C 20 44, 14 30, 22 21 C 30 12, 42 16, 46 25 C 50 16, 62 12, 70 21 C 78 30, 72 44, 46 60 Z"
        fill="#fde8d0"
        stroke="#e07a2f"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M118 14 C 100 14, 94 30, 98 44 C 102 58, 120 62, 128 52 C 134 44, 124 40, 126 34 C 128 26, 138 24, 134 18 C 131 14, 124 14, 118 14 Z"
        fill="#e7ebe3"
        stroke="#7d8a74"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M126 34 C 134 36, 140 40, 146 46" fill="none" stroke="#7d8a74" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
