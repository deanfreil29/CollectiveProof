"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { challengeBySlug, ONBOARDING_PLAN_KEY, type OnboardingPlan } from "@/lib/onboarding/catalog";
import type { MemberMission } from "@/lib/missions/types";

function dayNumber(startedAt: string, today: string) {
  const start = startedAt.slice(0, 10);
  const from = Date.parse(`${start}T00:00:00Z`);
  const to = Date.parse(`${today}T00:00:00Z`);

  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    return 1;
  }

  return Math.max(1, Math.round((to - from) / 86400000) + 1);
}

function calendarHref(name: string, today: string) {
  const [year, month, day] = today.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, day + 1, 15, 0, 0));
  const stamp = start.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Collective Proof//Challenge//EN",
    "BEGIN:VEVENT",
    `DTSTART:${stamp}`,
    "DURATION:PT30M",
    "RRULE:FREQ=DAILY",
    `SUMMARY:${name.replace(/[\r\n,;]/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

export function MissionWelcome({
  username,
  enrollments,
  today,
  force,
}: {
  username: string;
  enrollments: MemberMission[];
  today: string;
  force: boolean;
}) {
  const [plan, setPlan] = useState<OnboardingPlan | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(ONBOARDING_PLAN_KEY);

    if (!raw) {
      return;
    }

    try {
      const saved = JSON.parse(raw) as OnboardingPlan;

      if (!saved || typeof saved.savedAt !== "number") {
        return;
      }

      const fresh = Date.now() - saved.savedAt < 7 * 86400000;

      if (force || fresh) {
        setPlan(saved);
      }
    } catch {
      sessionStorage.removeItem(ONBOARDING_PLAN_KEY);
    }
  }, [force]);

  if (!plan) {
    return null;
  }

  const active =
    enrollments.find((mission) => mission.slug === plan.currentSlug && mission.status === "active") ??
    enrollments.find((mission) => mission.status === "active") ??
    null;
  const slug = active?.slug ?? plan.currentSlug;
  const challenge = slug ? challengeBySlug(slug) : null;
  const name = active?.name ?? challenge?.name ?? "Your challenge";
  const day = active ? dayNumber(active.startedAt, today) : 1;
  const totalDays = active?.durationDays ?? 42;
  const progress = Math.min(100, Math.max(day > 0 ? 6 : 0, Math.round((day / totalDays) * 100)));
  const count = Math.max(plan.total, 1);

  return (
    <section className="mission-welcome stack" aria-labelledby="my-missions-title">
      <p className="home-kicker">My Missions</p>
      <h2 id="my-missions-title" className="home-title">
        {username}
      </h2>
      <article className="card stack">
        <p className="onboard-kicker">
          {active ? `Challenge 1 of ${count} · Day ${day}` : `${count === 1 ? "1 challenge" : `${count} challenges`} saved`}
        </p>
        <h3>{name}</h3>
        {active ? (
          <>
            <div className="onboard-meter" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="stat-note">
              Day {day} of {totalDays}
            </p>
          </>
        ) : (
          <p className="stat-note">Start each challenge on a day that works for you. The window does not begin until you tap Start.</p>
        )}
        <div className="onboard-row">
          {active ? (
            <Link className="btn-primary" href={slug ? `/missions/${slug}` : "/missions"}>
              Log today
            </Link>
          ) : null}
          <a className="btn-secondary" href={calendarHref(name, today)} download={`${name}.ics`}>
            Add to calendar
          </a>
        </div>
        <Link href="/missions/log">Log a new LDL or blood pressure reading</Link>
      </article>
      {challenge ? (
        <article className="card stack">
          <h3>Set up your space</h3>
          <p>{challenge.tip}</p>
        </article>
      ) : null}
      {plan.note ? <p className="onboard-note">{plan.note}</p> : null}
      {plan.path === "starter" && plan.upNext ? (
        <article className="card stack">
          <p className="onboard-kicker">Up next · starts week {plan.upNext.week}</p>
          <h3>{plan.upNext.name}</h3>
        </article>
      ) : null}
    </section>
  );
}
