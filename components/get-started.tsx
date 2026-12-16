"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { LogReadingButton } from "@/components/log-reading-button";
import { ReminderForm, StartMission } from "@/components/mission-controls";
import type { CatalogMission } from "@/lib/missions/types";
import type { DashboardSeason } from "@/lib/seasons/rules";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";

const picks = [
  "30-minute-daily-walk",
  "cut-sodium",
  "oats-every-morning",
  "sleep-7-9-hours",
  "olive-oil-for-butter",
];

export function GetStarted({
  missions,
  reminder,
  unitPreference,
  focus,
  seasons,
  hasActive,
  activeSlug,
  keepPrivateDefault = false,
}: {
  missions: CatalogMission[];
  reminder: string | null;
  unitPreference: "mg_dl" | "mmol_l";
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  seasons: DashboardSeason[];
  hasActive: boolean;
  activeSlug: string | null;
  keepPrivateDefault?: boolean;
}) {
  const suggested = useMemo(() => {
    const preferred = picks
      .map((slug) => missions.find((mission) => mission.slug === slug))
      .filter((mission): mission is CatalogMission => Boolean(mission));
    const rest = missions.filter((mission) => !picks.includes(mission.slug));
    return [...preferred, ...rest].slice(0, 6);
  }, [missions]);

  const [step, setStep] = useState(hasActive ? 2 : 1);
  const condition = focus === "cholesterol" ? "cholesterol" : "blood_pressure";
  const needsBaseline =
    SEASONS_VISIBLE && seasons.some((season) => season.nextReadingLabel?.toLowerCase().includes("baseline"));

  useEffect(() => {
    if (hasActive && step === 1) {
      setStep(2);
    }
  }, [hasActive, step]);

  return (
    <div className="get-started stack">
      <header className="stack">
        <p className="home-kicker">First session</p>
        <h1 className="page-title">Get into the loop</h1>
        <p>Three short steps: pick a challenge, set a reminder, then mark complete or log today’s action.</p>
        <ol className="get-started-steps" aria-label="Get started steps">
          <li aria-current={step === 1 ? "step" : undefined}>1. Challenge</li>
          <li aria-current={step === 2 ? "step" : undefined}>2. Reminder</li>
          <li aria-current={step === 3 ? "step" : undefined}>3. Mark complete or log</li>
        </ol>
      </header>

      {step === 1 ? (
        <section className="card stack">
          <h2>Pick one challenge</h2>
          <p className="stat-note">Start with one practical action. You can add more later.</p>
          <div className="get-started-picks">
            {suggested.map((mission) => (
              <article key={mission.id} className="get-started-pick">
                <div>
                  <strong>{mission.name}</strong>
                  <p className="stat-note">{mission.days} days</p>
                </div>
                <StartMission missionId={mission.id} nextHref="/missions/get-started" />
              </article>
            ))}
          </div>
          <button type="button" className="btn-secondary" onClick={() => setStep(2)} disabled={!hasActive}>
            {hasActive ? "Continue" : "Start a challenge to continue"}
          </button>
          <Link href="/missions?view=find">Browse all challenges</Link>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="card stack">
          <h2>Set a daily reminder</h2>
          <p className="stat-note">
            We’ll email you “Done today?” at this time once Resend is connected. You can also allow home-screen alerts in
            the browser.
          </p>
          <ReminderForm initial={reminder} />
          <div className="split-actions">
            <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
              Back
            </button>
            <button type="button" className="btn-primary" onClick={() => setStep(3)}>
              Continue
            </button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="card stack">
          <h2>{needsBaseline ? "Log baseline vitals" : "Mark Complete"}</h2>
          {needsBaseline ? (
            <>
              <p className="stat-note">
                You’re in a season enrollment window. A baseline reading now makes your later season score meaningful.
              </p>
              <LogReadingButton
                condition={condition}
                unitPreference={unitPreference}
                challenges={[]}
                label="Log baseline numbers"
                title="Baseline numbers"
                detail="Keep taking prescribed medicines. Do not stop or change them."
                confirmCopy="Saved. That baseline is on your record for the season."
                keepPrivateDefault={keepPrivateDefault}
              />
            </>
          ) : (
            <p className="stat-note">Open your challenge and tap Mark Complete or the Log action once you’ve done today’s step.</p>
          )}
          {activeSlug ? (
            <Link className="btn-primary" href={`/missions/${activeSlug}`}>
              Open challenge
            </Link>
          ) : (
            <Link className="btn-primary" href="/missions">
              Go to Dashboard
            </Link>
          )}
          <div className="split-actions">
            <button type="button" className="btn-secondary" onClick={() => setStep(2)}>
              Back
            </button>
            <Link className="btn-secondary" href="/missions">
              Finish later on Dashboard
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
