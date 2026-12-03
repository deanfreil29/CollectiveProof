/** Small line icons for BP / cholesterol / diabetes condition pills. */

export function BloodPressureCuffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="8.5" width="12" height="9" rx="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="8.5" cy="13" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M8.5 11.6v1.7l1 .6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14.5 14.5c2.4 0 4 1.4 4.8 2.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20.2" cy="19" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function BloodTestTubeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      {/* Tilted blood sample tube with stopper and fill line */}
      <path d="M8.6 3.8 11.4 2.6l1.1 2.5-2.8 1.2z" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path
        d="M9.4 6.2 14.8 17.8a2 2 0 0 0 2.6.8 2 2 0 0 0 .8-2.6L12.8 4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.2 11.4 15.1 13.1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SugarPileIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      {/* Soft sugar granules stacked into a clear mound */}
      <ellipse cx="12" cy="17.6" rx="7.2" ry="3.2" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <ellipse cx="8.2" cy="14.2" rx="2.4" ry="2.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="12.2" cy="13.2" rx="2.6" ry="2.3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="15.8" cy="14.4" rx="2.3" ry="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="10.2" cy="10.4" rx="2.1" ry="1.9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="13.8" cy="10.2" rx="2.2" ry="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="12" cy="7.2" rx="1.9" ry="1.7" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
