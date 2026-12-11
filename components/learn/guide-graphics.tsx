import { BpCuffGraphic, BpSnapshotGraphic, OfficeHomeGraphic, OrganGraphic } from "@/components/bp/bp-graphics";

export function TravelGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="An artery cross-section with LDL particles in the open channel.">
      <circle cx="80" cy="36" r="28" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="3" />
      <circle cx="80" cy="36" r="16" fill="#f6f3f1" />
      <circle cx="74" cy="34" r="3.2" fill="#d4a017" />
      <circle cx="86" cy="38" r="3.2" fill="#d4a017" />
      <circle cx="80" cy="28" r="2.6" fill="#e0a106" />
    </svg>
  );
}

export function EnterGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="An artery cross-section with LDL particles moving into the wall.">
      <circle cx="80" cy="36" r="28" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="3" />
      <circle cx="80" cy="36" r="16" fill="#f6f3f1" />
      <circle cx="76" cy="34" r="3.2" fill="#d4a017" />
      <circle cx="96" cy="24" r="3.2" fill="#d4a017" />
      <circle cx="102" cy="42" r="3" fill="#e07a2f" />
      <path d="M88 30l10-8" fill="none" stroke="#5c6756" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function PlaqueGrowGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="An artery cross-section with plaque growing inside the wall.">
      <circle cx="80" cy="36" r="28" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="3" />
      <circle cx="80" cy="36" r="16" fill="#f6f3f1" />
      <path d="M64 28a28 28 0 0 0 8 32L80 36Z" fill="#e07a2f" />
      <circle cx="70" cy="40" r="2.4" fill="#f1d899" />
    </svg>
  );
}

export function ClotGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="An artery cross-section with plaque and a clot narrowing the opening.">
      <circle cx="80" cy="36" r="28" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="3" />
      <circle cx="80" cy="36" r="16" fill="#f6f3f1" />
      <path d="M64 28a28 28 0 0 0 8 32L80 36Z" fill="#e07a2f" />
      <path d="M78 34c-6 2-8 8-4 12 6 4 12 2 14-2-4-2-6-8-10-10Z" fill="#ab5264" />
    </svg>
  );
}

export function SystolicGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="A pressure wave with the peak marked as the top number, when the heart squeezes.">
      <path d="M12 52 C 28 52, 36 18, 52 18 S 72 52, 88 52 S 108 18, 124 18 S 148 52, 156 52" fill="none" stroke="#7d8a74" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="52" cy="18" r="5" fill="#fff" stroke="#e07a2f" strokeWidth="2.2" />
      <line x1="52" y1="24" x2="52" y2="58" stroke="#c5cebe" strokeWidth="1.4" strokeDasharray="3 3" />
    </svg>
  );
}

export function DiastolicGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="A pressure wave with the trough marked as the bottom number, between beats.">
      <path d="M12 52 C 28 52, 36 18, 52 18 S 72 52, 88 52 S 108 18, 124 18 S 148 52, 156 52" fill="none" stroke="#7d8a74" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="88" cy="52" r="5" fill="#fff" stroke="#3f7a52" strokeWidth="2.2" />
      <line x1="88" y1="20" x2="88" y2="46" stroke="#c5cebe" strokeWidth="1.4" strokeDasharray="3 3" />
    </svg>
  );
}

export function RestGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="A clock showing a five-minute rest before a home blood pressure reading.">
      <circle cx="80" cy="36" r="24" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="2.4" />
      <circle cx="80" cy="36" r="2.4" fill="#5c6756" />
      <path d="M80 18 v4 M80 50 v4 M58 36 h4 M98 36 h4" fill="none" stroke="#7d8a74" strokeWidth="2" strokeLinecap="round" />
      <path d="M80 36 v-14" fill="none" stroke="#5c6756" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M80 36 L92 29" fill="none" stroke="#e07a2f" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function SaltGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="A small salt cellar.">
      <ellipse cx="80" cy="50" rx="18" ry="7" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="2.2" />
      <path d="M64 48 V28 c0-6 7-10 16-10 s16 4 16 10 v20" fill="#f6f3f1" stroke="#7d8a74" strokeWidth="2.2" />
      <ellipse cx="80" cy="28" rx="16" ry="6" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="2.2" />
      <circle cx="76" cy="27" r="1.6" fill="#c5cebe" />
      <circle cx="84" cy="29" r="1.4" fill="#c5cebe" />
      <circle cx="80" cy="24" r="1.3" fill="#c5cebe" />
    </svg>
  );
}

export function ProduceGraphic() {
  return (
    <svg viewBox="0 0 160 72" className="ldl-limit-art" role="img" aria-label="A leaf standing in for potassium-rich food.">
      <path d="M80 58 C 58 42, 62 16, 80 14 C 98 16, 102 42, 80 58 Z" fill="#e7ebe3" stroke="#7d8a74" strokeWidth="2.2" />
      <path d="M80 56 V18" fill="none" stroke="#5c6756" strokeWidth="2" strokeLinecap="round" />
      <path d="M80 32 C 70 28, 66 24, 64 20 M80 40 C 90 36, 94 30, 96 24" fill="none" stroke="#7d8a74" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function GuideProcessArt({
  kind,
}: {
  kind:
    | "travel"
    | "enter"
    | "plaque"
    | "clot"
    | "systolic"
    | "diastolic"
    | "snapshot"
    | "organ"
    | "cuff"
    | "office"
    | "rest"
    | "salt"
    | "produce";
}) {
  if (kind === "enter") {
    return <EnterGraphic />;
  }

  if (kind === "plaque") {
    return <PlaqueGrowGraphic />;
  }

  if (kind === "clot") {
    return <ClotGraphic />;
  }

  if (kind === "systolic") {
    return <SystolicGraphic />;
  }

  if (kind === "diastolic") {
    return <DiastolicGraphic />;
  }

  if (kind === "snapshot") {
    return <BpSnapshotGraphic />;
  }

  if (kind === "organ") {
    return <OrganGraphic />;
  }

  if (kind === "cuff") {
    return <BpCuffGraphic />;
  }

  if (kind === "office") {
    return <OfficeHomeGraphic />;
  }

  if (kind === "rest") {
    return <RestGraphic />;
  }

  if (kind === "salt") {
    return <SaltGraphic />;
  }

  if (kind === "produce") {
    return <ProduceGraphic />;
  }

  return <TravelGraphic />;
}
