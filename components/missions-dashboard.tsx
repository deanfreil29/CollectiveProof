"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { ConditionToggle } from "@/components/condition-toggle";
import { FindMissions } from "@/components/find-missions";
import { LocalEvents } from "@/components/local-events";
import { MyMissions } from "@/components/my-missions";
import { formatEventWhen } from "@/lib/events/present";
import type { LocalBoard } from "@/lib/events/types";
import { ProposalList } from "@/components/proposal-list";
import { NumbersCard, type ReadingRow } from "@/components/numbers-card";
import { RankCard } from "@/components/rank-card";
import { SeasonHome } from "@/components/season-home";
import type { Proposal, ProposalNote } from "@/lib/experiments/types";
import { type CatalogMission, type MemberMission } from "@/lib/missions/types";
import type { DashboardSeason } from "@/lib/seasons/rules";
import type { ProofStanding, ReviewListItem } from "@/lib/reviews/types";

type MissionView = "mine" | "find" | "local";

export function MissionsDashboard({
  focus,
  readings,
  standing,
  seasonHome,
  missions,
  enrollments,
  scores = [],
  proposals = [],
  notes = [],
  needsSql,
  needsPhase4 = false,
  initialView = "mine",
  asOf,
  unitPreference,
  localEvents,
}: {
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  readings: ReadingRow[];
  standing: {
    needsSql: boolean;
    failed: boolean;
    standing: ProofStanding | null;
  };
  seasonHome: {
    joined: DashboardSeason[];
    joinHref: string;
    joinLabel: string;
    showJoin: boolean;
    failed: boolean;
    nextLabel: string | null;
    enrollmentOpen: boolean;
    registrationOpensLabel: string | null;
    pendingSql: boolean;
  };
  missions: CatalogMission[];
  enrollments: MemberMission[];
  scores?: ReviewListItem[];
  proposals?: Proposal[];
  notes?: ProposalNote[];
  needsSql: boolean;
  needsPhase4?: boolean;
  initialView?: MissionView;
  asOf: string;
  unitPreference: "mg_dl" | "mmol_l";
  localEvents: LocalBoard;
}) {
  const params = useSearchParams();
  const view = params.get("view");
  const current = view === "find" || view === "local" ? view : initialView;
  const [condition, setCondition] = useState<"blood_pressure" | "cholesterol">(
    focus === "cholesterol" ? "cholesterol" : "blood_pressure",
  );
  const progressCondition = condition;

  const board = (
    <>
      {needsSql ? (
        <section className="card stack">
          <h2>The 10 challenges are not loaded yet</h2>
          <p>
            This site is still talking to the testing project whose id starts with mwxc and ends
            with kiyv. That database does not have this update yet. Open that project, choose SQL
            Editor, paste the entire file, click Run with nothing highlighted, then refresh and
            open Find Challenges.
          </p>
          <p>
            <strong>cp-app/supabase/migrations/20261124180000_phase2_missions.sql</strong>
          </p>
          <p>If the editor shows a red error, the whole file is cancelled. Blood pressure shows 4 challenges. Cholesterol shows the rest.</p>
        </section>
      ) : null}

      <div className={current === "mine" ? "home-dashboard" : "dash-grid dash-grid-wide"}>
        {current === "mine" ? (
          <div className="home-side">
            <NumbersCard
              condition={progressCondition}
              readings={readings}
              asOf={asOf}
              unitPreference={unitPreference}
              challenges={enrollments
                .filter((mission) => mission.status === "active")
                .map((mission) => ({ id: mission.id, name: mission.name, target: mission.target }))}
            />
            <RankCard standing={standing.standing} needsSql={standing.needsSql} failed={standing.failed} />
            <SeasonHome
              joined={seasonHome.joined}
              joinHref={seasonHome.joinHref}
              joinLabel={seasonHome.joinLabel}
              showJoin={seasonHome.showJoin}
              failed={seasonHome.failed}
              nextLabel={seasonHome.nextLabel}
              enrollmentOpen={seasonHome.enrollmentOpen}
              registrationOpensLabel={seasonHome.registrationOpensLabel}
              pendingSql={seasonHome.pendingSql}
            />
            <Link className="local-tile" href="/missions?view=local">
              <span className="local-tile-copy">
                <p className="eyebrow home-kicker">
                  <PinIcon /> Near you
                </p>
                <h2>
                  Local events <span aria-hidden="true">›</span>
                </h2>
                <p>
                  {localEvents.upcomingCount > 0
                    ? `${localEvents.upcomingCount} upcoming near you`
                    : "5Ks, walks, markets, and screenings."}
                </p>
              </span>
              <LocalArt />
            </Link>
          </div>
        ) : null}
        <section className={current === "mine" ? "home-main" : "mission-board stack"} aria-labelledby="mission-view-title">
          {current === "mine" ? <p className="home-kicker">My progress</p> : null}
          <h2 id="mission-view-title" className={current === "mine" ? "home-title" : "sr-only"}>
            {current === "find" ? "Find Challenges" : current === "local" ? "Local Challenges" : "My Challenges"}
          </h2>
          {current === "mine" ? (
            <>
              <MyMissions enrollments={enrollments} condition="all" />
              <AttendedEvents events={localEvents.events} />
              <ProposalList proposals={proposals} notes={notes} needsSql={needsPhase4} condition={condition} />
            </>
          ) : null}
        </section>
      </div>
    </>
  );

  if (current === "find") {
    return (
      <div className="challenge-catalog">
        {needsSql ? (
          <section className="card stack">
            <h2>The 10 challenges are not loaded yet</h2>
            <p>
              This site is still talking to the testing project whose id starts with mwxc and ends with kiyv. That
              database does not have this update yet. Open that project, choose SQL Editor, paste the entire file,
              click Run with nothing highlighted, then refresh.
            </p>
            <p>
              <strong>cp-app/supabase/migrations/20261124180000_phase2_missions.sql</strong>
            </p>
          </section>
        ) : null}
        <FindMissions
          missions={missions}
          enrollments={enrollments}
          scores={scores}
          unitPreference={unitPreference}
          localEvents={localEvents}
        />
      </div>
    );
  }

  if (current === "mine") {
    return (
      <div className="home-screen">
        <ConditionToggle condition={condition} onChange={setCondition} />
        {board}
      </div>
    );
  }

  return (
    <div className="challenge-catalog">
      <LocalEvents variant="board" board={localEvents} missions={missions} condition={condition} onCondition={setCondition} />
    </div>
  );
}

function AttendedEvents({ events }: { events: LocalBoard["events"] }) {
  const attended = events.filter((event) => event.myStatus === "went");

  if (attended.length === 0) {
    return null;
  }

  return (
    <section className="card stack" aria-labelledby="attended-events">
      <h3 id="attended-events">Events you went to</h3>
      <ul className="event-history">
        {attended.map((event) => (
          <li key={event.id}>
            <strong>{event.name}</strong>
            <span>{formatEventWhen(Date.parse(event.startsAt))}</span>
          </li>
        ))}
      </ul>
      <Link href="/missions?view=local">See local events</Link>
    </section>
  );
}

function PinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 21s6-5.2 6-10a6 6 0 0 0-12 0c0 4.8 6 10 6 10Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11" r="1.8" fill="currentColor" />
    </svg>
  );
}

function LocalArt() {
  return (
    <svg className="local-art" viewBox="0 0 320 120" aria-hidden="true">
      <path d="M0 86c34-22 62-20 96 2s58 24 92 2 62-16 132 8v22H0Z" fill="#e6e9e0" />
      <path d="M0 102c42-12 74-4 112 8s70 8 108-8 62-4 100 6v12H0Z" fill="#d5d9cc" />
      <path d="M214 78c0-12 18-12 18 0 0 8-9 18-9 18s-9-10-9-18Z" fill="#8b977f" />
      <circle cx="223" cy="76" r="3.2" fill="#fffcfb" />
    </svg>
  );
}
