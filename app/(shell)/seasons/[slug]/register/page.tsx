import type { Metadata } from "next";
import Link from "next/link";

import { AccountGate } from "@/components/account-gate";
import { SeasonRegisterForm } from "@/components/season-register-form";
import { CalendarSqlPaste, DraftNote, SqlPaste } from "@/components/sql-paste";
import { LogoutButton } from "@/components/logout-button";
import { MedicalDisclaimer } from "@/components/status-screens";
import { parseIsoDate } from "@/lib/auth/age";
import { getSessionState } from "@/lib/auth/session";
import { loadMissionHome } from "@/lib/missions/load";
import { loadSeasonBundle, loadSeasonProfile } from "@/lib/seasons/load";
import {
  baselineWindow,
  formatSeasonDate,
  meetsMinimumAge,
  openBaselineWindow,
  seasonFlair,
  seasonPhase,
  seasonToday,
} from "@/lib/seasons/rules";
import { BP_LATER_FALLBACK, PAYMENT_NOTE_FALLBACK, PHASE_LABEL } from "@/lib/seasons/types";

export const metadata: Metadata = { title: "Join a season" };

export default async function SeasonRegisterPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Log in to join a season"
        detail="Season registration needs an account."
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

  const entry = bundle.entries.find((item) => item.seasonId === season.id && item.condition === "cholesterol");
  const phase = seasonPhase(season, today);
  const closedText = bundle.config.registrationClosedText ?? "Registration closed when this season started.";
  const reviewLabel = bundle.config.reviewLabel;

  if (entry) {
    return (
      <div className="stack">
        <Link className="back-link" href="/seasons">
          ← Seasons
        </Link>
        <h1 className="page-title">You are entered</h1>
        <p className="season-flair">{seasonFlair(season.name, entry.bibNumber)}</p>
        <p>
          <strong>{PHASE_LABEL[phase]}.</strong>
        </p>
        {entry.rankable ? null : (
          <>
            {bundle.config.tgDirectText ? <p>{bundle.config.tgDirectText}</p> : null}
            <DraftNote label={reviewLabel} />
          </>
        )}
        <MedicalDisclaimer />
      </div>
    );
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

  const fullWindow = baselineWindow(season.startsOn, bundle.config.baselineDays);
  const openWindow = openBaselineWindow(season.startsOn, bundle.config.baselineDays, today);

  if (!fullWindow) {
    return (
      <div className="stack">
        <h1 className="page-title">{season.name}</h1>
        <p>The baseline window is not configured yet.</p>
        <DraftNote label={reviewLabel} />
        <MedicalDisclaimer />
      </div>
    );
  }

  if (!openWindow) {
    return (
      <div className="stack">
        <Link className="back-link" href="/seasons">
          ← Seasons
        </Link>
        <h1 className="page-title">{season.name}</h1>
        <p>
          The baseline window has not started. It runs from {formatSeasonDate(fullWindow.start)} through{" "}
          {formatSeasonDate(fullWindow.end)}.
        </p>
        <MedicalDisclaimer />
      </div>
    );
  }

  const missions = home.needsSql
    ? []
    : home.missions.map((mission) => ({ id: mission.id, name: mission.name }));

  return (
    <div className="stack">
      <Link className="back-link" href="/seasons">
        ← Seasons
      </Link>
      <SeasonRegisterForm
        slug={season.slug}
        seasonName={season.name}
        earliest={openWindow.start}
        latest={openWindow.end}
        bpLaterLabel={bundle.config.bpLaterText ?? BP_LATER_FALLBACK}
        reviewLabel={reviewLabel}
        paymentNote={profile.isPro ? null : bundle.config.paymentText ?? PAYMENT_NOTE_FALLBACK}
        missions={missions}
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
