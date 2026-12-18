import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AccountGate } from "@/components/account-gate";
import { LeaveSeasonButton } from "@/components/leave-season-button";
import { SeasonRegisterForm } from "@/components/season-register-form";
import { CalendarSqlPaste, DraftNote, SqlPaste } from "@/components/sql-paste";
import { LogoutButton } from "@/components/logout-button";
import { MedicalDisclaimer } from "@/components/status-screens";
import { parseIsoDate } from "@/lib/auth/age";
import { getSessionState } from "@/lib/auth/session";
import { loadMissionHome } from "@/lib/missions/load";
import { loadSeasonBundle, loadSeasonProfile } from "@/lib/seasons/load";
import {
  bpBaselineWeek,
  bpFinalWeek,
  formatSeasonDate,
  meetsMinimumAge,
  openBaselineWindow,
  seasonPhase,
  seasonToday,
} from "@/lib/seasons/rules";
import { CONDITION_LABEL, PHASE_LABEL, type SeasonCondition } from "@/lib/seasons/types";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Join a season",
  "Register for a Collective Proof season. An account is required to join.",
);

export default async function SeasonRegisterPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!SEASONS_VISIBLE) {
    notFound();
  }

  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Create an account to join a season"
        detail="Starting a Season needs an account."
        next={`/seasons/${(await params).slug}/register`}
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const { slug } = await params;
  const [bundle, profile, home] = await Promise.all([
    loadSeasonBundle(),
    loadSeasonProfile(session.profile.id),
    loadMissionHome(),
  ]);
  const today = seasonToday();

  if (bundle.needsSql) {
    return (
      <div className="stack">
        <SqlPaste />
        <MedicalDisclaimer />
      </div>
    );
  }

  if (bundle.failed || !profile) {
    return (
      <div className="stack">
        <p className="card">Seasons could not be loaded. Refresh and try again.</p>
        <MedicalDisclaimer />
      </div>
    );
  }

  const season = bundle.seasons.find((item) => item.slug === slug);

  if (!season) {
    return (
      <div className="stack">
        <h1 className="page-title">Season</h1>
        {bundle.needsCalendarSql ? <CalendarSqlPaste /> : <p className="card">That season is not on the list.</p>}
        <Link className="btn-secondary" href="/seasons">
          Back to seasons
        </Link>
        <MedicalDisclaimer />
      </div>
    );
  }

  const seasonEntries = bundle.entries.filter((item) => item.seasonId === season.id);
  const entered = seasonEntries.map((item): SeasonCondition =>
    item.condition === "blood_pressure" ? "blood_pressure" : "cholesterol",
  );
  const phase = seasonPhase(season, today);
  const closedText = bundle.config.registrationClosedText ?? "Registration closed when this season started.";
  const reviewLabel = bundle.config.reviewLabel;

  if (entered.includes("cholesterol") && entered.includes("blood_pressure")) {
    redirect(`/seasons/${season.slug}`);
  }

  if (seasonEntries.length > 0 && phase !== "registration") {
    redirect(`/seasons/${season.slug}`);
  }

  if (phase !== "registration") {
    return (
      <div className="stack">
        <Link className="back-link" href="/seasons">
          ← Seasons
        </Link>
        <h1 className="page-title">{season.name}</h1>
        <p>
          <strong>{PHASE_LABEL[phase]}.</strong> {phase === "upcoming" ? null : closedText}
        </p>
        {phase === "upcoming" ? <p>Registration opens {formatSeasonDate(season.registrationOpens)}.</p> : null}
        <MedicalDisclaimer />
      </div>
    );
  }

  const dob = profile.dateOfBirth && parseIsoDate(profile.dateOfBirth) ? profile.dateOfBirth : null;

  if (!dob) {
    return (
      <div className="stack">
        <h1 className="page-title">Confirm your age</h1>
        <p>Enter your date of birth. Collective Proof is for adults 18 and older.</p>
        <p>This profile has no date of birth we can read, so this page will not guess. Log out, then use the account form. That form is the age check.</p>
        <LogoutButton />
        <MedicalDisclaimer />
      </div>
    );
  }

  if (bundle.config.minimumAge === null) {
    return (
      <div className="stack">
        <h1 className="page-title">Confirm your age</h1>
        <p>The age rule is not configured yet.</p>
        <DraftNote label={reviewLabel} />
        <MedicalDisclaimer />
      </div>
    );
  }

  if (!meetsMinimumAge(dob, bundle.config.minimumAge)) {
    return (
      <div className="stack">
        <h1 className="page-title">Confirm your age</h1>
        <p>{bundle.config.ageBlockText ?? "You must be 18 or older to join."}</p>
        <DraftNote label={reviewLabel} />
        <MedicalDisclaimer />
      </div>
    );
  }

  const openWindow = openBaselineWindow(season.startsOn, bundle.config.baselineDays, today);
  const missions = home.needsSql
    ? []
    : home.missions.map((mission) => ({
        id: mission.id,
        slug: mission.slug,
        name: mission.name,
        target: mission.target,
        conditions: mission.conditions,
      }));

  return (
    <div className="stack">
      <Link className="back-link" href={seasonEntries.length > 0 ? `/seasons/${season.slug}` : "/seasons"}>
        ← {seasonEntries.length > 0 ? season.name : "Seasons"}
      </Link>
      {seasonEntries.length > 0 ? (
        <section className="card stack">
          <p>
            You are entered for {entered.map((item) => CONDITION_LABEL[item].toLowerCase()).join(" and ")}. You can add
            the other one here, or leave and sign up again.
          </p>
          <LeaveSeasonButton slug={season.slug} seasonName={season.name} canRejoin />
        </section>
      ) : null}
      <SeasonRegisterForm
        slug={season.slug}
        seasonName={season.name}
        earliest={openWindow?.start ?? null}
        latest={openWindow?.end ?? null}
        bpWeek={bpBaselineWeek(season.startsOn, bundle.config.bpBaselineDays)}
        bpMinDays={bundle.config.bpMinDays ?? 3}
        retestWindow={{ start: season.ldlFinishWindowStart, end: season.ldlFinishWindowEnd }}
        bpFinalWeek={bpFinalWeek(season.endsOn, bundle.config.bpFinishDays)}
        entered={entered}
        reviewLabel={reviewLabel}
        today={today}
        missions={missions}
        ldlTargets={bundle.config.ldlTargets}
        apobTargets={bundle.config.apobTargets}
        bpTargets={bundle.config.bpTargets}
        missionNote={
          home.needsSql || missions.length === 0
            ? "The challenge list is not available right now. You can choose challenges later."
            : null
        }
      />
      <MedicalDisclaimer />
    </div>
  );
}
