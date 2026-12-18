"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { FindMissions } from "@/components/find-missions";
import { LocalEvents } from "@/components/local-events";
import { MissionWelcome } from "@/components/mission-welcome";
import { MyMissions } from "@/components/my-missions";
import { RenderBoundary } from "@/components/render-boundary";
import type { LocalBoard } from "@/lib/events/types";
import { NumbersCard, type ReadingRow } from "@/components/numbers-card";
import { ProofLeaderboard } from "@/components/proof-leaderboard";
import { SeasonHome } from "@/components/season-home";
import { type CatalogMission, type MemberMission } from "@/lib/missions/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import type { DashboardSeason } from "@/lib/seasons/rules";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";
import type { LeaderRow, ProofStanding, ReviewListItem } from "@/lib/reviews/types";

type MissionView = "mine" | "find" | "local";

type SeasonHomeCard = {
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

export function MissionsDashboard({
  focus,
  readings,
  standing,
  leaders,
  seasonHome,
  missions,
  enrollments,
  savedMissions = [],
  scores = [],
  needsSql,
  initialView = "mine",
  asOf,
  today,
  username,
  unitPreference,
  localEvents,
  preview = false,
  shareCommunityReadings = true,
}: {
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  readings: ReadingRow[];
  standing: {
    needsSql: boolean;
    failed: boolean;
    standing: ProofStanding | null;
  };
  leaders: {
    needsSql: boolean;
    failed: boolean;
    rows: LeaderRow[];
  };
  seasonHome?: SeasonHomeCard;
  missions: CatalogMission[];
  enrollments: MemberMission[];
  savedMissions?: CatalogMission[];
  scores?: ReviewListItem[];
  needsSql: boolean;
  initialView?: MissionView;
  asOf: string;
  today: string;
  username: string;
  unitPreference: "mg_dl" | "mmol_l";
  localEvents: LocalBoard;
  preview?: boolean;
  shareCommunityReadings?: boolean;
}) {
  return (
    <RenderBoundary fallback={<p className="card">Your dashboard could not be loaded. Refresh and try again.</p>}>
      <MissionsDashboardView
        focus={focus}
        readings={Array.isArray(readings) ? readings : []}
        standing={standing}
        leaders={{
          needsSql: leaders.needsSql === true,
          failed: leaders.failed === true,
          rows: Array.isArray(leaders.rows) ? leaders.rows : [],
        }}
        seasonHome={seasonHome}
        missions={Array.isArray(missions) ? missions : []}
        enrollments={Array.isArray(enrollments) ? enrollments : []}
        savedMissions={Array.isArray(savedMissions) ? savedMissions : []}
        scores={Array.isArray(scores) ? scores : []}
        needsSql={needsSql}
        initialView={initialView}
        asOf={asOf}
        today={today}
        username={username || ""}
        unitPreference={unitPreference}
        localEvents={localEvents}
        preview={preview}
        shareCommunityReadings={shareCommunityReadings}
      />
    </RenderBoundary>
  );
}

function MissionsDashboardView({
  focus,
  readings,
  standing,
  leaders,
  seasonHome,
  missions,
  enrollments,
  savedMissions = [],
  scores = [],
  needsSql,
  initialView = "mine",
  asOf,
  today,
  username,
  unitPreference,
  localEvents,
  preview = false,
  shareCommunityReadings = true,
}: {
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  readings: ReadingRow[];
  standing: {
    needsSql: boolean;
    failed: boolean;
    standing: ProofStanding | null;
  };
  leaders: {
    needsSql: boolean;
    failed: boolean;
    rows: LeaderRow[];
  };
  seasonHome?: SeasonHomeCard;
  missions: CatalogMission[];
  enrollments: MemberMission[];
  savedMissions?: CatalogMission[];
  scores?: ReviewListItem[];
  needsSql: boolean;
  initialView?: MissionView;
  asOf: string;
  today: string;
  username: string;
  unitPreference: "mg_dl" | "mmol_l";
  localEvents: LocalBoard;
  preview?: boolean;
  shareCommunityReadings?: boolean;
}) {
  const params = useSearchParams();
  const view = params.get("view");
  const left = params.get("left");
  const held = params.get("held");
  const current = view === "find" || view === "local" ? view : initialView;
  const [condition, setCondition] = useState<"blood_pressure" | "cholesterol">(
    focus === "cholesterol" ? "cholesterol" : "blood_pressure",
  );
  const progressCondition = condition;

  const board = (
    <>
      {needsSql ? <p className="card">{MEMBER_UNAVAILABLE}</p> : null}
      {left === "1" ? (
        <p className="card">
          You left that challenge.
          {held === "1"
            ? " Your written note is held for a reviewer because it may tell people to change a prescription."
            : held === "0"
              ? " Your written note could not be held for a reviewer."
              : null}
        </p>
      ) : null}

      <div className={current === "mine" ? "home-dashboard" : "dash-grid dash-grid-wide"}>
        {current === "mine" ? (
          <div className="home-side">
            <NumbersCard
              className="home-numbers"
              condition={progressCondition}
              onCondition={setCondition}
              readings={readings}
              asOf={asOf}
              unitPreference={unitPreference}
              challenges={enrollments
                .filter((mission) => mission.status === "active")
                .map((mission) => ({ id: mission.id, name: mission.name, target: mission.target }))}
              locked={preview}
              keepPrivateDefault={!shareCommunityReadings}
            />
            <ProofLeaderboard
              rows={leaders.rows}
              standing={standing.standing}
              username={username}
              needsSql={leaders.needsSql || standing.needsSql}
              failed={leaders.failed || standing.failed}
              sample={preview}
              condition={progressCondition}
              onCondition={setCondition}
            />
            {SEASONS_VISIBLE && seasonHome ? (
              <div className="home-season">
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
              </div>
            ) : null}
          </div>
        ) : null}
        <section className={current === "mine" ? "home-main" : "mission-board stack"} aria-labelledby="mission-view-title">
          {current === "mine" && !preview ? (
            <MissionWelcome
              username={username}
              enrollments={enrollments}
              today={today}
              force={params.get("welcome") === "1"}
            />
          ) : null}
          <h2 id="mission-view-title" className={current === "mine" ? "home-title" : "sr-only"}>
            {current === "find" ? "Find Challenges" : current === "local" ? "Local events" : "My Challenges"}
          </h2>
          {current === "mine" ? (
            <MyMissions
              enrollments={enrollments}
              savedMissions={savedMissions}
              missions={missions}
              condition="all"
              preview={preview}
              highlightSlug={preview ? params.get("challenge") : null}
              shareCommunityReadings={shareCommunityReadings}
            />
          ) : null}
        </section>
      </div>
    </>
  );

  if (current === "find") {
    return (
      <div className="challenge-catalog">
        {needsSql ? <p className="card">{MEMBER_UNAVAILABLE}</p> : null}
        <FindMissions
          missions={missions}
          enrollments={enrollments}
          scores={scores}
        />
      </div>
    );
  }

  if (current === "mine") {
    return (
      <div className="home-screen">
        {preview ? (
          <p className="example-account-banner" role="status">
            Example account. Sample numbers, challenges, and ranks — not a real member.
          </p>
        ) : null}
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
