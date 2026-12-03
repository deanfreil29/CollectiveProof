/** Small line icons for BP / cholesterol / diabetes condition pills. Sized for 16–20px. */

export function BloodPressureCuffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      {/* Arm cuff band */}
      <rect x="2" y="10.2" width="13.2" height="7.2" rx="2.3" fill="none" stroke="currentColor" strokeWidth="2.15" />
      {/* Gauge dial on top of cuff */}
      <circle cx="8.6" cy="6.2" r="3.4" fill="none" stroke="currentColor" strokeWidth="2.15" />
      <path
        d="M8.6 4.4v2.2l1.5.85"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Hose + bulb */}
      <path d="M15.2 14.8c2.4 0 3.8 1.25 4.6 2.7" fill="none" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
      <circle cx="20.5" cy="19.2" r="2.45" fill="none" stroke="currentColor" strokeWidth="2.15" />
    </svg>
  );
}

export function BloodTestTubeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      {/* Outline stopper */}
      <rect x="7.8" y="2.3" width="8.4" height="2.6" rx="0.85" fill="none" stroke="currentColor" strokeWidth="2.1" />
      {/* Upright tube walls + rounded bottom */}
      <path
        d="M9.3 4.9v10.6a2.7 2.7 0 0 0 5.4 0V4.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Blood fill — lower half only, so empty tube above reads clearly */}
      <path d="M9.85 12.4h4.3v3a2.15 2.15 0 0 1-4.3 0v-3Z" fill="currentColor" stroke="none" />
      {/* Meniscus / fill line */}
      <path d="M9.85 12.4h4.3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function SugarPileIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      {/* Spaced sugar crystals — pile silhouette without merging into grapes */}
      <rect x="3.6" y="14.6" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.95" />
      <rect x="9.6" y="15" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.95" />
      <rect x="15.6" y="14.6" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.95" />
      <rect x="6.6" y="9.4" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.95" />
      <rect x="12.6" y="9.4" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.95" />
      <rect x="9.6" y="4.2" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.95" />
    </svg>
  );
}
