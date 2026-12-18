import { Suspense } from "react";
import type { Metadata } from "next";

import { AccountGate } from "@/components/account-gate";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { CatalogSkeleton } from "@/components/page-skeletons";
import { GuestPagesSqlPaste } from "@/components/sql-paste";
import { FindMissions } from "@/components/find-missions";
import { MissionsDashboard } from "@/components/missions-dashboard";
import { type ReadingRow } from "@/components/numbers-card";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState, type Profile } from "@/lib/auth/session";
import { loadLocalEvents } from "@/lib/events/load";
import { emptyLocalBoard } from "@/lib/events/types";
import { loadSeasonCohorts } from "@/lib/engagement/load";
import { loadMissionHome } from "@/lib/missions/load";
import { loadPublicCatalog } from "@/lib/missions/public";
import { savedChallengeSlugs } from "@/lib/onboarding/catalog";
import { sampleDashboard } from "@/lib/preview/dashboard";
import { loadMyStanding, loadProofLeaders, loadReviewCatalog } from "@/lib/reviews/load";
import { nextSeasonCountdown } from "@/lib/seasons/countdown";
import { emptySeasonConfig } from "@/lib/seasons/config";
import { loadSeasonBundle } from "@/lib/seasons/load";
import { dashboardSeasonHome, seasonToday } from "@/lib/seasons/rules";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";
import { shareMeta } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}): Promise<Metadata> {
  const { view } = await searchParams;

  if (view === "find") {
    return shareMeta(
      "Discover challenges",
      "Browse science-backed blood pressure and cholesterol challenges. An account is required to start one.",
      { path: "/missions?view=find" },
    );
  }

  return shareMeta(
    "Challenges",
    "Track your challenges or explore Collective Proof without signing up. An account is required to start or save.",
    { path: "/missions" },
  );
}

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

    return (
      <Suspense fallback={params.view === "find" ? <CatalogSkeleton /> : <DashboardSkeleton />}>
        <GuestMissions view={params.view} />
      </Suspense>
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const initialView = params.view === "find" || params.view === "local" ? params.view : "mine";

  return (
    <Suspense fallback={initialView === "find" ? <CatalogSkeleton /> : <DashboardSkeleton />}>
      <SignedInMissions profile={session.profile} initialView={initialView} />
    </Suspense>
  );
}

async function GuestMissions({ view }: { view?: string }) {
  const [catalog, reviews, seasons] = await Promise.all([
    loadPublicCatalog(),
    loadReviewCatalog(),
    SEASONS_VISIBLE ? loadSeasonBundle({ publicOnly: true }) : Promise.resolve(hiddenSeasonBundle()),
  ]);

  if (view === "find") {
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

  const sample = sampleDashboard(catalog.missions);
  const today = seasonToday();
  const seasonHome = SEASONS_VISIBLE ? seasonHomeFrom(seasons, today, {}) : undefined;

  return (
    <div className="dash">
      <MissionsDashboard
        preview
        focus={sample.focus}
        readings={sample.readings}
        standing={{ needsSql: false, failed: false, standing: sample.standing }}
        leaders={{ needsSql: false, failed: false, rows: sample.leaders }}
        seasonHome={seasonHome}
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
      <MedicalDisclaimer />
    </div>
  );
}

async function SignedInMissions({
  profile,
  initialView,
}: {
  profile: Profile;
  initialView: "mine" | "find" | "local";
}) {
  try {
    const [{ supabase }, home, catalog, standing, leaders, seasons, localEvents, cohorts] = await Promise.all([
      createClient(),
      recover(loadMissionHome(), { needsSql: false, missions: [], enrollments: [] }),
      recover(loadReviewCatalog(), { needsSql: false, failed: true, items: [] }),
      recover(loadMyStanding(), { needsSql: false, failed: true, standing: null }),
      recover(loadProofLeaders(), { needsSql: false, failed: true, rows: [] }),
      SEASONS_VISIBLE
        ? recover(loadSeasonBundle({ skipEnsure: true }), {
            needsSql: false as const,
            needsCalendarSql: false,
            failed: true as const,
            seasons: [],
            entries: [],
            config: emptySeasonConfig(),
          })
        : Promise.resolve(hiddenSeasonBundle()),
      recover(loadLocalEvents(), emptyLocalBoard()),
      SEASONS_VISIBLE
        ? recover(loadSeasonCohorts(), { needsSql: false, failed: true, cohorts: [], message: null })
        : Promise.resolve({ needsSql: false, failed: false, cohorts: [], message: null }),
    ]);
    const today = seasonToday();
    const cohortMap = Object.fromEntries(cohorts.cohorts.map((row) => [row.seasonId, row.enrolled]));
    const seasonHome = SEASONS_VISIBLE ? seasonHomeFrom(seasons, today, cohortMap) : undefined;
    const withPrivacy = await supabase
      .from("readings")
      .select("id, metric, value, unit, measured_at, keep_private")
      .order("measured_at", { ascending: false })
      .limit(200);
    const plain = withPrivacy.error
      ? await supabase
          .from("readings")
          .select("id, metric, value, unit, measured_at")
          .order("measured_at", { ascending: false })
          .limit(200)
      : null;
    const readings = asReadingRows(plain ? plain.data : withPrivacy.data);
    const answers = await supabase
      .from("profiles")
      .select("onboarding_answers")
      .eq("id", profile.id)
      .maybeSingle();
    const enrolledSlugs = new Set(home.enrollments.map((mission) => mission.slug));
    const savedMissions = savedChallengeSlugs(answers.data?.onboarding_answers)
      .map((slug) => home.missions.find((mission) => mission.slug === slug))
      .filter((mission): mission is (typeof home.missions)[number] => Boolean(mission))
      .filter((mission) => !enrolledSlugs.has(mission.slug));
    const dashboard = jsonPlain({
      focus: profile.focus,
      readings,
      standing,
      leaders,
      seasonHome,
      missions: home.missions,
      enrollments: home.enrollments,
      savedMissions,
      scores: catalog.items,
      needsSql: home.needsSql,
      asOf: new Date().toISOString(),
      today,
      username: profile.username || "",
      unitPreference: profile.unit_preference,
      localEvents,
    });

    return (
      <div className="dash">
        <MissionsDashboard
          focus={dashboard.focus}
          readings={dashboard.readings}
          standing={dashboard.standing}
          leaders={dashboard.leaders}
          seasonHome={dashboard.seasonHome}
          missions={dashboard.missions}
          enrollments={dashboard.enrollments}
          savedMissions={dashboard.savedMissions}
          scores={dashboard.scores}
          needsSql={dashboard.needsSql}
          initialView={initialView}
          asOf={dashboard.asOf}
          today={dashboard.today}
          username={dashboard.username}
          unitPreference={dashboard.unitPreference}
          localEvents={dashboard.localEvents}
          shareCommunityReadings={profile.share_community_readings}
        />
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

function hiddenSeasonBundle() {
  return {
    needsSql: false as const,
    needsCalendarSql: false,
    failed: false as const,
    seasons: [] as Awaited<ReturnType<typeof loadSeasonBundle>>["seasons"],
    entries: [] as Awaited<ReturnType<typeof loadSeasonBundle>>["entries"],
    config: emptySeasonConfig(),
  };
}

function seasonHomeFrom(
  seasons: Awaited<ReturnType<typeof loadSeasonBundle>>,
  today: string,
  cohortMap: Record<string, number>,
) {
  const seasonView = dashboardSeasonHome(seasons.seasons, seasons.entries, today, cohortMap, {
    bpBaselineDays: seasons.config.bpBaselineDays,
    bpFinishDays: seasons.config.bpFinishDays,
  });
  const nextSeason = seasons.failed ? null : nextSeasonCountdown(seasons.seasons, today);

  return {
    joined: seasonView.joined,
    joinHref: seasonView.joinHref,
    joinLabel: seasonView.joinLabel,
    showJoin: seasonView.showJoin,
    failed: seasons.failed,
    nextLabel: nextSeason?.label ?? null,
    enrollmentOpen: seasonView.enrollmentOpen,
    registrationOpensLabel: seasonView.registrationOpensLabel,
    pendingSql: (seasons.needsSql || seasons.needsCalendarSql) && seasons.seasons.length === 0,
  };
}

function recover<T>(promise: Promise<T>, fallback: T, ms = 6000) {
  return new Promise<T>((resolve) => {
    const timer = setTimeout(() => {
      console.error("dashboard loader timed out");
      resolve(fallback);
    }, ms);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        console.error(error);
        resolve(fallback);
      });
  });
}

function jsonPlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function asReadingRows(value: unknown): ReadingRow[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((row) => {
    if (!row || typeof row !== "object") {
      return [];
    }

    const item = row as Record<string, unknown>;

    if (typeof item.metric !== "string" || typeof item.unit !== "string") {
      return [];
    }

    const raw = item.value;
    const readingValue = typeof raw === "number" || typeof raw === "string" ? raw : null;

    if (readingValue === null || (typeof readingValue === "number" && !Number.isFinite(readingValue))) {
      return [];
    }

    return [
      {
        id: typeof item.id === "string" ? item.id : undefined,
        metric: item.metric,
        value: readingValue,
        unit: item.unit,
        measured_at: measuredAt(item.measured_at),
        keep_private: item.keep_private === true,
      },
    ];
  });
}

function measuredAt(value: unknown) {
  if (typeof value === "string" && value) {
    return value;
  }

  if (value && typeof value === "object" && "toISOString" in value && typeof (value as { toISOString?: unknown }).toISOString === "function") {
    try {
      return (value as { toISOString: () => string }).toISOString();
    } catch {
      return undefined;
    }
  }

  return undefined;
}
