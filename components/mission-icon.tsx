import type { ReactNode } from "react";

const icons: Record<string, () => ReactNode> = {
  "30-minute-daily-walk": WalkIcon,
  "7-day-bp-baseline": PulseIcon,
  "cut-sodium": ShakerIcon,
  "mediterranean-diet": BowlIcon,
  "try-the-portfolio-diet": BowlIcon,
  "psyllium-10g-a-day": LeafIcon,
  "plant-sterols-2g-a-day": CapsuleIcon,
  "switch-to-filtered-coffee": CupIcon,
  "handful-of-nuts-daily": HeartIcon,
  "olive-oil-for-butter": DropIcon,
  "oats-every-morning": SunIcon,
};

export function MissionIcon({ slug }: { slug: string }) {
  const Icon = icons[slug] ?? BeakerIcon;

  return (
    <span className="mission-icon" aria-hidden="true">
      <Icon />
    </span>
  );
}

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function WalkIcon() {
  return (
    <Svg>
      <circle cx="14" cy="5" r="1.6" fill="currentColor" stroke="none" />
      <path d="M8.5 11.2 12.2 9.6l2.4 2.3 2.6-1.3" />
      <path d="M11.4 14.2 9.2 19.4" />
      <path d="M12.6 13.6 14.6 16.2l2.4 3.2" />
    </Svg>
  );
}

function PulseIcon() {
  return (
    <Svg>
      <path d="M3.5 12h3.2l2.1-4.2 3.2 8.2 2.2-4h6.3" />
    </Svg>
  );
}

function ShakerIcon() {
  return (
    <Svg>
      <path d="M9 8h6l1.1 11.2H7.9L9 8Z" />
      <path d="M9.2 8V5.8h5.6V8" />
      <path d="M10.4 12.2h.1M13.2 14.4h.1" strokeWidth="2.4" />
    </Svg>
  );
}

function BowlIcon() {
  return (
    <Svg>
      <path d="M4.5 10h15" />
      <path d="M6 10c.4 4.4 2.6 7.2 6 7.2s5.6-2.8 6-7.2" />
      <path d="M9 10c.3-2 1.5-3.2 2.6-3.2" />
    </Svg>
  );
}

function LeafIcon() {
  return (
    <Svg>
      <path d="M12 20.2C11 14 13 9.2 19.2 5.6 17.2 12.4 14.2 16.4 12 20.2Z" />
      <path d="M12 20.2C13 14 11 9.2 4.8 5.6 6.8 12.4 9.8 16.4 12 20.2Z" />
      <path d="M12 20.2V8.4" />
    </Svg>
  );
}

function CapsuleIcon() {
  return (
    <Svg>
      <rect x="3.8" y="8.6" width="16.4" height="6.8" rx="3.4" transform="rotate(-28 12 12)" />
      <path d="M10.2 14.6 13.8 9.4" />
    </Svg>
  );
}

function CupIcon() {
  return (
    <Svg>
      <path d="M6 8.2h9.2V14a3.6 3.6 0 0 1-3.6 3.6H9.6A3.6 3.6 0 0 1 6 14V8.2Z" />
      <path d="M15.2 9.4h1.6a2.2 2.2 0 0 1 0 4.4h-1.6" />
      <path d="M9 5.2c.2 1 .9 1.2.9 2.2M11.6 5.2c.2 1 .9 1.2.9 2.2" />
    </Svg>
  );
}

function HeartIcon() {
  return (
    <Svg>
      <path d="M12 18.2s-5.6-3.4-5.6-6.8a3 3 0 0 1 5.6-1.5 3 3 0 0 1 5.6 1.5c0 3.4-5.6 6.8-5.6 6.8Z" />
    </Svg>
  );
}

function DropIcon() {
  return (
    <Svg>
      <path d="M12 4.2s4.8 5 4.8 8.2a4.8 4.8 0 0 1-9.6 0C7.2 9.2 12 4.2 12 4.2Z" />
    </Svg>
  );
}

function SunIcon() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 4.2v1.8M12 18v1.8M4.2 12h1.8M18 12h1.8M6.4 6.4l1.3 1.3M16.3 16.3l1.3 1.3M17.6 6.4l-1.3 1.3M7.7 16.3l-1.3 1.3" />
    </Svg>
  );
}

function BeakerIcon() {
  return (
    <Svg>
      <path d="M9 3.8h6" />
      <path d="M10 3.8v5.2L6.2 17.6A2 2 0 0 0 8 20.2h8a2 2 0 0 0 1.8-2.6L14 9V3.8" />
    </Svg>
  );
}
