"use client";

import Link from "next/link";
import { useState } from "react";

import { challengePhoto } from "@/components/mission-art";
import { Photo } from "@/components/photo";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;

const samples = [
  { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", doneDays: 2 },
  { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams", doneDays: 2 },
  { slug: "oats-every-morning", name: "Eat More Oats or Barley", doneDays: 4 },
  { slug: "handful-of-nuts-daily", name: "Handful of Nuts Daily", doneDays: 5 },
  { slug: "build-a-dash-plate", name: "Build a DASH Plate", doneDays: 3 },
  { slug: "cut-sodium", name: "Reduce Sodium", doneDays: 2 },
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
            <p className="splash-sample-kicker">Sample challenge</p>
            <h2 className="splash-sample-name">{sample.name}</h2>
          </div>
        </div>
        <div className="splash-sample-week" aria-hidden="true">
          {WEEKDAYS.map((day, dayIndex) => {
            const state = dayIndex < sample.doneDays ? "done" : dayIndex === sample.doneDays ? "today" : "todo";

            return (
              <span className="splash-sample-day" key={`${day}-${dayIndex}`}>
                {day}
                <span className={`splash-sample-dot is-${state}`}>
                  {state === "done" ? <SmallCheckIcon /> : null}
                </span>
              </span>
            );
          })}
        </div>
        <div className="splash-sample-actions">
          <Link className="splash-sample-log" href={`/missions?challenge=${sample.slug}`}>
            Try a check-in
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

function SmallCheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 12.5 9.2 17 19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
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
