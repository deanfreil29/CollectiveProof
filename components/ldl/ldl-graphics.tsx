export function SnapshotGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="Two lab results weeks apart with a band of natural variation between them.">
      <rect x="10" y="12" width="40" height="48" rx="8" fill="#e7ebe3" stroke="#5c6756" strokeWidth="1.8" />
      <rect x="18" y="22" width="24" height="3.5" rx="1.75" fill="#5c6756" />
      <rect x="18" y="30" width="18" height="3.5" rx="1.75" fill="#c5cebe" />
      <rect x="18" y="38" width="22" height="3.5" rx="1.75" fill="#c5cebe" />
      <rect x="18" y="46" width="14" height="3.5" rx="1.75" fill="#c5cebe" />
      <path d="M56 36c8-10 14-10 22 0s14 10 22 0" fill="none" stroke="#e0a106" strokeWidth="2.2" strokeDasharray="3 3" strokeLinecap="round" />
      <circle cx="80" cy="36" r="5.5" fill="#fff" stroke="#e0a106" strokeWidth="2" />
      <rect x="110" y="12" width="40" height="48" rx="8" fill="#e7ebe3" stroke="#5c6756" strokeWidth="1.8" />
      <rect x="118" y="22" width="24" height="3.5" rx="1.75" fill="#5c6756" />
      <rect x="118" y="30" width="20" height="3.5" rx="1.75" fill="#c5cebe" />
      <rect x="118" y="38" width="16" height="3.5" rx="1.75" fill="#c5cebe" />
      <rect x="118" y="46" width="18" height="3.5" rx="1.75" fill="#c5cebe" />
    </svg>
  );
}

export function CalculatedGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="Total cholesterol, HDL and triglycerides combining into an estimated LDL.">
      <circle cx="24" cy="36" r="11" fill="#7d8a74" />
      <circle cx="52" cy="18" r="8" fill="#d4a017" />
      <circle cx="52" cy="54" r="8" fill="#c2410c" />
      <path d="M36 36h28M60 22l18 12M60 50l18-12" fill="none" stroke="#5c6756" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M86 36h10" stroke="#5c6756" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M96 32l8 4-8 4" fill="#5c6756" />
      <circle cx="124" cy="36" r="16" fill="none" stroke="#7d8a74" strokeWidth="2.2" strokeDasharray="4 3" />
    </svg>
  );
}

export function LipoproteinGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="An LDL particle beside a lipoprotein(a) particle with its tail.">
      <circle cx="40" cy="36" r="16" fill="none" stroke="#7d8a74" strokeWidth="3" />
      <circle cx="40" cy="36" r="6" fill="#e7ebe3" />
      <circle cx="96" cy="36" r="16" fill="none" stroke="#e07a2f" strokeWidth="3" />
      <circle cx="96" cy="36" r="6" fill="#fde8d0" />
      <path d="M110 28c12 2 18-2 24-12" fill="none" stroke="#e07a2f" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M112 42c10 8 16 10 24 6" fill="none" stroke="#e07a2f" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function PlaqueGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="An artery cross-section with plaque beside a coronary calcium scan icon.">
      <circle cx="42" cy="36" r="20" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="3" />
      <circle cx="42" cy="36" r="11" fill="#f6f3f1" />
      <path d="M26 28a20 20 0 0 0 6 24L42 36Z" fill="#e07a2f" />
      <circle cx="118" cy="36" r="18" fill="none" stroke="#5c6756" strokeWidth="2.2" />
      <circle cx="118" cy="36" r="11" fill="none" stroke="#7d8a74" strokeWidth="2" />
      <circle cx="118" cy="36" r="3.2" fill="#7d8a74" />
    </svg>
  );
}

export function LdlBellCurve({ value, percentile }: { value?: number; percentile?: number }) {
  return (
    <BellCurve
      value={value}
      min={40}
      max={240}
      mean={108}
      sd={34}
      labels={value != null ? [100, value, 190] : [100, 190]}
      label={
        value != null && percentile != null
          ? `Bell curve of US adult LDL with ${value} marked. About ${percentile} percent of adults are below this value.`
          : "Bell curve of US adult LDL."
      }
    />
  );
}

export function BellCurve({
  value,
  min,
  max,
  mean,
  sd,
  labels: wanted,
  label,
}: {
  value?: number;
  min: number;
  max: number;
  mean: number;
  sd: number;
  labels: number[];
  label: string;
}) {
  const width = 320;
  const height = 108;
  const padX = 18;
  const padY = 10;
  const axisY = 82;
  const xAt = (x: number) => padX + ((x - min) / (max - min)) * (width - padX * 2);
  const yAt = (x: number) => {
    const z = (x - mean) / sd;
    return axisY - Math.exp(-0.5 * z * z) * 62;
  };
  const marked = value != null;
  const markValue = marked ? Math.min(max, Math.max(min, value)) : null;
  const markX = markValue != null ? xAt(markValue) : null;
  const steps: string[] = [];
  const left: string[] = [];

  for (let x = min; x <= max; x += 2) {
    steps.push(`${xAt(x).toFixed(1)},${yAt(x).toFixed(1)}`);
    if (markValue != null && x <= markValue) {
      left.push(`${xAt(x).toFixed(1)},${yAt(x).toFixed(1)}`);
    }
  }

  const startX = xAt(min);
  const endX = xAt(max);
  const hill = `M ${startX} ${axisY} L ${steps.join(" L ")} L ${endX} ${axisY} Z`;
  const shade =
    markX != null && left.length > 0 ? `M ${startX} ${axisY} L ${left.join(" L ")} L ${markX} ${axisY} Z` : null;
  const curve = `M ${steps[0]} L ${steps.slice(1).join(" L ")}`;
  const crowded = (max - min) * 0.06;
  const labels = wanted.filter(
    (item, index, list) =>
      list.indexOf(item) === index && (value == null || item === value || Math.abs(item - value) >= crowded),
  );

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="ldl-bell" role="img" aria-label={label}>
      <path d={hill} fill="#d5e0d0" />
      {shade ? <path d={shade} fill="#9fb59a" /> : null}
      <path d={curve} fill="none" stroke="#6a8f6c" strokeWidth="2.4" />
      {markX != null ? (
        <line x1={markX} y1={padY + 6} x2={markX} y2={axisY} stroke="#1c1e24" strokeWidth="2.3" />
      ) : null}
      <line x1={padX} y1={axisY} x2={width - padX} y2={axisY} stroke="#e4ddd6" strokeWidth="1.5" />
      {labels.map((item) => (
        <text key={item} x={xAt(Math.min(max, Math.max(min, item)))} y={axisY + 16} textAnchor="middle" className="ldl-bell-label">
          {item}
        </text>
      ))}
    </svg>
  );
}
