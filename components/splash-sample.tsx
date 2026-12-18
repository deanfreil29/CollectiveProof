"use client";

import Link from "next/link";
import { useState } from "react";

import { challengePhoto } from "@/components/mission-art";
import { Photo } from "@/components/photo";

const samples = [
  { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk" },
  { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams" },
  { slug: "oats-every-morning", name: "Eat More Oats or Barley" },
  { slug: "handful-of-nuts-daily", name: "Handful of Nuts Daily" },
  { slug: "build-a-dash-plate", name: "Build a DASH Plate" },
  { slug: "cut-sodium", name: "Reduce Sodium" },
] as const;

export function SplashSampleChallenge() {
  const [index, setIndex] = useState(0);
  const sample = samples[index];
  const photo = challengePhoto(sample.slug);

  function step(delta: number) {
    setIndex((value) => (value + delta + samples.length) % samples.length);
  }

  return (
    <div className="splash-sample">
      <article className="splash-sample-card" aria-live="polite">
        <div className="splash-sample-lead">
          <span className="splash-sample-photo">
            {photo ? <Photo src={photo.src} alt="" priority={index === 0} /> : <WalkMark />}
          </span>
          <div className="splash-sample-copy">
            <div className="splash-sample-heading">
              <p className="splash-sample-kicker">Sample challenge</p>
              <h2 className="splash-sample-name">{sample.name}</h2>
            </div>
            <Link className="splash-sample-log" href={`/missions/${sample.slug}`}>
              Preview Challenge
            </Link>
            <div className="splash-sample-nav">
              <button type="button" className="splash-sample-arrow" aria-label="Previous sample challenge" onClick={() => step(-1)}>
                <NavArrowIcon direction="left" />
              </button>
              <button type="button" className="splash-sample-arrow" aria-label="Next sample challenge" onClick={() => step(1)}>
                <NavArrowIcon direction="right" />
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

function WalkMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="4.2" r="1.7" fill="currentColor" />
      <path
        d="M9.2 21.2 11 13.5l-2.2-2.1L7.2 14M11 13.5l2.4 1.4 2.8 6.3M13.4 8.2 11 13.5l-2.6-4.2 1.4-2.4h3.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NavArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      {direction === "left" ? (
        <path d="M15 6 9 12l6 6" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}
