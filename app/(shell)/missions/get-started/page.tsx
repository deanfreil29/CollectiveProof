import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AccountGate } from "@/components/account-gate";
import { GetStarted } from "@/components/get-started";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadSeasonCohorts } from "@/lib/engagement/load";
import { loadMissionHome } from "@/lib/missions/load";
import { emptySeasonConfig } from "@/lib/seasons/config";
import { loadSeasonBundle } from "@/lib/seasons/load";
import { dashboardSeasonHome, seasonToday } from "@/lib/seasons/rules";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";
import { shareMeta } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = shareMeta(
  "Get started",
  "Pick a first challenge and start tracking on Collective Proof.",
  { path: "/missions/get-started" },
);

export default async function GetStartedPage() {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Create an account to get started"
        detail="Starting a challenge needs an account."
        next="/missions/get-started"
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const [{ supabase }, home, seasons, cohorts] = await Promise.all([
    createClient(),
    loadMissionHome(),
    SEASONS_VISIBLE
      ? loadSeasonBundle()
      : Promise.resolve({
          needsSql: false as const,
          needsCalendarSql: false,
          failed: false as const,
          seasons: [],
          entries: [],
          config: emptySeasonConfig(),
        }),
    SEASONS_VISIBLE
      ? loadSeasonCohorts()
      : Promise.resolve({ needsSql: false, failed: false, cohorts: [], message: null }),
  ]);
  const { data: profile } = await supabase.from("profiles").select("reminder_time").maybeSingle();
  const reminder =
    typeof profile?.reminder_time === "string" ? profile.reminder_time.slice(0, 5) : null;
  const today = seasonToday();
  const cohortMap = Object.fromEntries(cohorts.cohorts.map((row) => [row.seasonId, row.enrolled]));
  const seasonView = dashboardSeasonHome(seasons.seasons, seasons.entries, today, cohortMap, {
    bpBaselineDays: seasons.config.bpBaselineDays,
    bpFinishDays: seasons.config.bpFinishDays,
  });
  const active = home.enrollments.find((mission) => mission.status === "active") ?? null;

  if (home.needsSql) {
    redirect("/missions");
  }

  return (
    <div className="dash">
      <GetStarted
        missions={home.missions}
        reminder={reminder}
        unitPreference={session.profile.unit_preference}
        focus={session.profile.focus}
        seasons={seasonView.joined}
        hasActive={Boolean(active)}
        activeSlug={active?.slug ?? null}
        keepPrivateDefault={!session.profile.share_community_readings}
      />
      <MedicalDisclaimer />
    </div>
  );
}
