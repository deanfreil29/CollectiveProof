import { Suspense } from "react";
import type { Metadata } from "next";

import { MissionsDashboard } from "@/components/missions-dashboard";
import { type ReadingRow } from "@/components/numbers-card";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadProposals } from "@/lib/experiments/load";
import { loadLocalEvents } from "@/lib/events/load";
import { loadSeasonCohorts } from "@/lib/engagement/load";
import { loadMissionHome } from "@/lib/missions/load";
import { loadMyStanding, loadReviewCatalog } from "@/lib/reviews/load";
import { nextSeasonCountdown } from "@/lib/seasons/countdown";
import { loadSeasonBundle } from "@/lib/seasons/load";
import { dashboardSeasonHome, seasonToday } from "@/lib/seasons/rules";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Challenges" };

export default async function MissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const session = await getSessionState();

  if (session.status !== "ready") {
    return null;
  }

  const params = await searchParams;
  const initialView = params.view === "find" || params.view === "local" ? params.view : "mine";
  const [{ supabase }, home, catalog, proposals, standing, seasons, localEvents, cohorts] = await Promise.all([
    createClient(),
    loadMissionHome(),
    loadReviewCatalog(),
    loadProposals(),
    loadMyStanding(),
    loadSeasonBundle(),
    loadLocalEvents(),
    loadSeasonCohorts(),
  ]);
  const today = seasonToday();
  const cohortMap = Object.fromEntries(cohorts.cohorts.map((row) => [row.seasonId, row.enrolled]));
  const seasonView = dashboardSeasonHome(seasons.seasons, seasons.entries, today, cohortMap);
  const nextSeason = seasons.failed ? null : nextSeasonCountdown(seasons.seasons, today);
  const { data } = await supabase
    .from("readings")
    .select("metric, value, unit, measured_at")
    .order("measured_at", { ascending: false })
    .limit(200);
  const readings = (data ?? []) as ReadingRow[];

  return (
    <div className="dash">
      <Suspense fallback={<p className="card">Loading challenges…</p>}>
      <MissionsDashboard
        focus={session.profile.focus}
        readings={readings}
        standing={standing}
        seasonHome={{
          joined: seasonView.joined,
          joinHref: seasonView.joinHref,
          joinLabel: seasonView.joinLabel,
          showJoin: seasonView.showJoin,
          failed: seasons.failed,
          nextLabel: nextSeason?.label ?? null,
          enrollmentOpen: seasonView.enrollmentOpen,
          registrationOpensLabel: seasonView.registrationOpensLabel,
          pendingSql: (seasons.needsSql || seasons.needsCalendarSql) && seasons.seasons.length === 0,
        }}
        missions={home.missions}
        enrollments={home.enrollments}
        scores={catalog.items}
        proposals={proposals.proposals}
        notes={proposals.notes}
        needsSql={home.needsSql}
        needsPhase4={proposals.needsSql}
        initialView={initialView}
        asOf={new Date().toISOString()}
        unitPreference={session.profile.unit_preference}
        localEvents={localEvents}
      />
      </Suspense>
      <MedicalDisclaimer />
    </div>
  );
}
