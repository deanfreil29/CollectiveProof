"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { challengePhoto } from "@/components/mission-art";
import { DoneButton } from "@/components/mission-controls";
import { Photo } from "@/components/photo";
import { RepeatChallenge } from "@/components/repeat-challenge";
import { ReviewChallenge } from "@/components/review-challenge";
import { withYouCopy } from "@/lib/engagement/present";
import { challengeCheckInCta } from "@/lib/missions/check-in-cta";
import { homeChallengeCopy } from "@/lib/missions/home-card";
import { planSummaryLine } from "@/lib/missions/plan-prompts";
import { checkedToday, streakDays, weekMarks } from "@/lib/missions/progress";
import type { CatalogMission, MemberMission } from "@/lib/missions/types";
import { ONBOARDING_PLAN_KEY, type OnboardingPlan } from "@/lib/onboarding/catalog";

export function MyMissions({
  enrollments,
  savedMissions = [],
  missions = [],
  condition,
  preview = false,
  highlightSlug = null,
  shareCommunityReadings = true,
}: {
  enrollments: MemberMission[];
  savedMissions?: CatalogMission[];
  missions?: CatalogMission[];
  condition: "blood_pressure" | "cholesterol" | "all";
  preview?: boolean;
  highlightSlug?: string | null;
  shareCommunityReadings?: boolean;
}) {
  const [planSlugs, setPlanSlugs] = useState<string[]>([]);

  useEffect(() => {
    const raw = sessionStorage.getItem(ONBOARDING_PLAN_KEY);

    if (!raw) {
      return;
    }

    try {
      const saved = JSON.parse(raw) as OnboardingPlan;
      const slugs = Array.isArray(saved.slugs)
        ? saved.slugs.filter((slug): slug is string => typeof slug === "string")
        : saved.currentSlug
          ? [saved.currentSlug]
          : [];
      setPlanSlugs(slugs);
    } catch {
      sessionStorage.removeItem(ONBOARDING_PLAN_KEY);
    }
  }, []);

  useEffect(() => {
    if (!highlightSlug) {
      return;
    }

    document.getElementById(`challenge-${highlightSlug}`)?.scrollIntoView({ block: "nearest" });
  }, [highlightSlug, enrollments]);

  const visible =
    condition === "all" ? enrollments : enrollments.filter((mission) => mission.conditions.includes(condition));
  const active = visible.filter((mission) => mission.status === "active");
  const finished = visible.filter((mission) => mission.status !== "active");
  const enrolledSlugs = new Set(enrollments.map((mission) => mission.slug));
  const fromAnswers = savedMissions.filter((mission) => !enrolledSlugs.has(mission.slug));
  const fromPlan = planSlugs
    .map((slug) => missions.find((mission) => mission.slug === slug) ?? fromAnswers.find((mission) => mission.slug === slug))
    .filter((mission): mission is CatalogMission => Boolean(mission))
    .filter((mission) => !enrolledSlugs.has(mission.slug));
  const merged = [...fromAnswers];

  for (const mission of fromPlan) {
    if (!merged.some((item) => item.slug === mission.slug)) {
      merged.push(mission);
    }
  }

  const saved =
    condition === "all" ? merged : merged.filter((mission) => mission.conditions.includes(condition));
  const logDates = active.flatMap((mission) => mission.logDates);
  const week = weekMarks(logDates);
  const loggedCount = week.filter((day) => day.logged).length;

  return (
    <div className="my-missions stack">
      <div className="home-bottom">
        <section className="week-strip week-strip-photo" aria-label="This week">
          <Photo className="home-tile-photo" src="/dashboard/streak-photo.jpg" alt="" priority />
          <div className="home-tile-shade" aria-hidden="true" />
          <div className="home-tile-body">
            <p className="home-kicker">Your Streak</p>
            <div className="streak-head">
              <strong>This week</strong>
              <span>
                {loggedCount} of 7 days
              </span>
            </div>
            <div className="week-days">
              {week.map((day) => (
                <span key={day.key} className="week-day">
                  {day.label}
                  <span className={day.logged ? "week-mark on" : "week-mark"}>{day.logged ? "✓" : ""}</span>
                </span>
              ))}
            </div>
          </div>
        </section>
        <Link className="find-quiet find-quiet-photo" href="/missions?view=find">
          <Photo className="home-tile-photo" src="/dashboard/next-challenge-photo.jpg" alt="" priority />
          <div className="home-tile-shade" aria-hidden="true" />
          <span className="home-tile-body find-quiet-copy">
            <strong>Find your next challenge</strong>
            <p>Build a healthier routine with a new science-backed challenge.</p>
          </span>
          <ArrowIcon />
        </Link>
      </div>
      {saved.length === 0 && active.length === 0 ? (
        <section className="card mission-empty dashboard-empty">
          <div>
            <h3>Choose your first challenge</h3>
            <p>Pick one practical action, set a reminder, then mark complete or log today’s action.</p>
          </div>
          <Link className="btn-primary" href={preview ? "/signup" : "/missions/get-started"}>
            Get into the loop
          </Link>
        </section>
      ) : (
        <>
          {saved.map((mission) => (
            <SavedCard
              key={mission.id}
              mission={mission}
              preview={preview}
              share={shareCommunityReadings}
            />
          ))}
          {active.map((mission) => (
            <ActiveCard key={mission.id} mission={mission} preview={preview} />
          ))}
        </>
      )}
      {finished.length > 0 ? (
        <section className="stack">
          <h2>Finished</h2>
          {finished.map((mission) => (
            <div key={mission.id} className="history-repeat">
              <Link className="browse-card history-card" href={`/missions/${mission.slug}`}>
                <strong>{mission.name}</strong>
                <span>{mission.status === "completed" ? "Challenge completed" : "Ended early"}</span>
                <span>{mission.resultTag === "combo" ? "Combo" : "Clean"}</span>
              </Link>
              {preview || !homeChallengeCopy(mission).done ? null : (
                <ReviewChallenge enrollmentId={mission.id} />
              )}
              {preview ? null : <RepeatChallenge enrollmentId={mission.id} />}
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}

function SavedCard({
  mission,
  preview,
  share,
}: {
  mission: CatalogMission;
  preview: boolean;
  share: boolean;
}) {
  const photo = challengePhoto(mission.slug);
  const withYou = withYouCopy(mission.withYou, true);

  return (
    <article className="home-mission">
      <div className={photo ? "home-mission-visual home-mission-visual-photo" : "home-mission-visual"}>
        {photo ? (
          <>
            <Photo className="home-mission-photo" src={photo.src} alt="" />
            <span className="home-mission-shade" aria-hidden="true" />
          </>
        ) : (
          <span className="mission-tile" aria-hidden="true">
            <ChallengeGlyph slug={mission.slug} target={mission.target} />
          </span>
        )}
        <div className="home-mission-heading">
          <h2>
            <Link href={`/missions/${mission.slug}`}>{mission.name}</Link>
          </h2>
          {withYou ? <p className="belonging-note">{withYou}</p> : null}
        </div>
      </div>
      <div className="home-copy">
        <p className="day-line">Not started yet</p>
        <p className="home-plan-line">Start on a day that works for you. The {mission.days}-day window begins then.</p>
      </div>
      <div className="home-action">
        {preview ? (
          <Link className="btn-primary btn-check" href="/signup">
            Start
          </Link>
        ) : (
          <StartSavedChallenge missionId={mission.id} share={share} />
        )}
      </div>
    </article>
  );
}

function StartSavedChallenge({ missionId, share }: { missionId: string; share: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function start() {
    if (pending) {
      return;
    }

    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/missions/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionId, share }),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;

      if (!response.ok || !body?.ok) {
        setMessage(body?.message ?? "Something went wrong. Try again.");
        return;
      }

      router.refresh();
    } catch {
      setMessage("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <button type="button" className="btn-primary btn-check" disabled={pending} onClick={() => void start()}>
        {pending ? "Starting…" : "Start"}
      </button>
      {message ? <p className="form-error">{message}</p> : null}
    </div>
  );
}

function ActiveCard({ mission, preview = false }: { mission: MemberMission; preview?: boolean }) {
  const copy = homeChallengeCopy(mission);
  const cta = challengeCheckInCta({ slug: mission.slug, name: mission.name });
  const withYou = withYouCopy(mission.withYou, mission.status === "active");
  const photo = challengePhoto(mission.slug);
  const planLine = planSummaryLine(mission.slug, mission.planAnswers);
  const streak = streakDays(mission.logDates);
  const todayDone = checkedToday(mission.logDates);
  const oneTap = !copy.done && !copy.milestones;
  const dayLine = oneTap && streak > 0 ? `${streak}-day streak · ${copy.line}` : copy.line;

  return (
    <article className="home-mission" id={preview ? `challenge-${mission.slug}` : undefined}>
      <div className={photo ? "home-mission-visual home-mission-visual-photo" : "home-mission-visual"}>
        {photo ? (
          <>
            <Photo className="home-mission-photo" src={photo.src} alt="" />
            <span className="home-mission-shade" aria-hidden="true" />
          </>
        ) : (
          <span className="mission-tile" aria-hidden="true">
            <ChallengeGlyph slug={mission.slug} target={mission.target} />
          </span>
        )}
        <div className="home-mission-heading">
          <h2>
            <Link href={`/missions/${mission.slug}`}>{mission.name}</Link>
          </h2>
          {withYou ? <p className="belonging-note">{withYou}</p> : null}
        </div>
      </div>
      <div className="home-copy">
        <p className="day-line">{dayLine}</p>
        {planLine ? <p className="home-plan-line">{planLine}</p> : null}
        <div className="home-meter">
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${copy.percent}%` }} />
          </div>
          <span>{copy.percent}%</span>
        </div>
      </div>
      <div className="home-action">
        {oneTap && !preview ? (
          <DoneButton enrollmentId={mission.id} done={todayDone} idle={cta.label} doneLabel={cta.doneLabel} />
        ) : (
          <Link className={oneTap ? "btn-primary btn-check" : "btn-quiet"} href={`/missions/${mission.slug}`}>
            {oneTap && todayDone ? cta.doneLabel : copy.action}
          </Link>
        )}
        {preview || !copy.done ? null : <ReviewChallenge enrollmentId={mission.id} />}
        {preview || !copy.done ? null : <RepeatChallenge enrollmentId={mission.id} />}
      </div>
    </article>
  );
}

function ChallengeGlyph({ slug, target }: { slug: string; target: string }) {
  if (/walk|run|move/.test(slug)) {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4.2 15.8h13.4c1.5 0 2.5-.8 2.8-1.9.3-.9-.3-1.7-1.1-1.9l-2.6-.5c-1.3-.2-2-1.1-1.8-2.3l.4-2.1c.2-.8-.4-1.5-1.2-1.5H12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M4.2 15.8c.4-2.2 1.8-3.3 3.8-3.3h2.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }

  if (/diet|oat|oil|coffee|food|nut|sterol|psyllium/.test(slug) || target !== "blood_pressure") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6.5 11.2h11l-.9 5.2a2.2 2.2 0 0 1-2.2 1.8H9.6a2.2 2.2 0 0 1-2.2-1.8l-.9-5.2Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M12 11.2V7.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M12 8.2c-1.8-.3-3-1.4-3.5-2.8 1.8.2 2.9 1 3.5 2.8Z" fill="currentColor" />
        <path d="M12 8.6c1.5-.2 2.5-1.1 3-2.3-1.5.2-2.5.9-3 2.3Z" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12.5h4.2l1.7-4.6 2.8 8.4L14 12.5H21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
