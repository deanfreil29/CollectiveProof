import { Suspense } from "react";
import type { Metadata } from "next";

import { AccountGate } from "@/components/account-gate";
import { GuestPagesSqlPaste } from "@/components/sql-paste";
import { FindMissions } from "@/components/find-missions";
import { MissionsDashboard } from "@/components/missions-dashboard";
import { type ReadingRow } from "@/components/numbers-card";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadLocalEvents } from "@/lib/events/load";
import { emptyLocalBoard } from "@/lib/events/types";
import { loadSeasonCohorts } from "@/lib/engagement/load";
import { loadMissionHome } from "@/lib/missions/load";
import { loadPublicCatalog } from "@/lib/missions/public";
import { sampleDashboard } from "@/lib/preview/dashboard";
import { loadMyStanding, loadReviewCatalog } from "@/lib/reviews/load";
import { nextSeasonCountdown } from "@/lib/seasons/countdown";
import { emptySeasonConfig } from "@/lib/seasons/config";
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
  const params = await searchParams;

  if (session.status === "anonymous") {
    if (params.view === "local") {
      return (
        <AccountGate
          title="Create an account to open local events"
          detail="Saving a place and marking events needs an account."
          next="/missions?view=local"
        />
      );
    }

    const [catalog, reviews, seasons] = await Promise.all([
      loadPublicCatalog(),
      loadReviewCatalog(),
      loadSeasonBundle({ publicOnly: true }),
    ]);

    if (params.view === "find") {
      return (
        <div className="dash">
          {catalog.needsSql ? (
            <GuestPagesSqlPaste setup={process.env.NEXT_PUBLIC_APP_ENV !== "live"} />
          ) : catalog.failed ? (
            <p className="card">Challenges could not be loaded. Refresh and try again.</p>
          ) : (
            <div className="challenge-catalog">
              <FindMissions missions={catalog.missions} enrollments={[]} scores={reviews.items} />
            </div>
          )}
          <MedicalDisclaimer />
        </div>
      );
    }

    const sample = sampleDashboard();
    const today = seasonToday();
    const seasonView = dashboardSeasonHome(seasons.seasons, [], today, {}, {
      bpBaselineDays: seasons.config.bpBaselineDays,
      bpFinishDays: seasons.config.bpFinishDays,
    });
    const nextSeason = seasons.failed ? null : nextSeasonCountdown(seasons.seasons, today);

    return (
      <div className="dash">
        <Suspense fallback={<p className="card">Loading challenges…</p>}>
          <MissionsDashboard
            preview
            focus={sample.focus}
            readings={sample.readings}
            standing={{ needsSql: false, failed: false, standing: sample.standing }}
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
            missions={catalog.missions}
            enrollments={sample.enrollments}
            scores={reviews.items}
            needsSql={false}
            initialView="mine"
            asOf={sample.asOf}
            today={sample.today}
            username={sample.username}
            unitPreference={sample.unitPreference}
            localEvents={emptyLocalBoard()}
          />
        </Suspense>
        <MedicalDisclaimer />
      </div>
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const initialView = params.view === "find" || params.view === "local" ? params.view : "mine";

  try {
    const [{ supabase }, home, catalog, standing, seasons, localEvents, cohorts] = await Promise.all([
      createClient(),
      recover(loadMissionHome(), { needsSql: false, missions: [], enrollments: [] }),
      recover(loadReviewCatalog(), { needsSql: false, failed: true, items: [] }),
      recover(loadMyStanding(), { needsSql: false, failed: true, standing: null }),
      recover(loadSeasonBundle(), {
        needsSql: false,
        needsCalendarSql: false,
        failed: true,
        seasons: [],
        entries: [],
        config: emptySeasonConfig(),
      }),
      recover(loadLocalEvents(), emptyLocalBoard()),
      recover(loadSeasonCohorts(), { needsSql: false, failed: true, cohorts: [], message: null }),
    ]);
    const today = seasonToday();
    const cohortMap = Object.fromEntries(cohorts.cohorts.map((row) => [row.seasonId, row.enrolled]));
    const seasonView = dashboardSeasonHome(seasons.seasons, seasons.entries, today, cohortMap, {
      bpBaselineDays: seasons.config.bpBaselineDays,
      bpFinishDays: seasons.config.bpFinishDays,
    });
    const nextSeason = seasons.failed ? null : nextSeasonCountdown(seasons.seasons, today);
    const withPrivacy = await supabase
      .from("readings")
      .select("metric, value, unit, measured_at, keep_private")
      .order("measured_at", { ascending: false })
      .limit(200);
    const plain = withPrivacy.error
      ? await supabase
          .from("readings")
          .select("metric, value, unit, measured_at")
          .order("measured_at", { ascending: false })
          .limit(200)
      : null;
    const readings = ((plain ? plain.data : withPrivacy.data) ?? []) as ReadingRow[];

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
          needsSql={home.needsSql}
          initialView={initialView}
          asOf={new Date().toISOString()}
          today={today}
          username={session.profile.username}
          unitPreference={session.profile.unit_preference}
          localEvents={localEvents}
        />
        </Suspense>
        <MedicalDisclaimer />
      </div>
    );
  } catch (error) {
    console.error("signed-in dashboard failed", error);
    return (
      <div className="dash">
        <p className="card">Your dashboard could not be loaded. Refresh and try again.</p>
        <MedicalDisclaimer />
      </div>
    );
  }
}

function recover<T>(promise: Promise<T>, fallback: T) {
  return promise.catch((error) => {
    console.error(error);
    return fallback;
  });
}
