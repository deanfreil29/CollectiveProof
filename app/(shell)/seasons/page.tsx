import type { Metadata } from "next";

import { AccountGate } from "@/components/account-gate";
import { SeasonHub } from "@/components/season-hub";
import { CalendarSqlPaste, SqlPaste } from "@/components/sql-paste";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { nextSeasonCountdown } from "@/lib/seasons/countdown";
import { loadSeasonBundle } from "@/lib/seasons/load";
import { seasonToday } from "@/lib/seasons/rules";

export const metadata: Metadata = { title: "Seasons" };

export default async function SeasonsPage() {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Log in to open Seasons"
        detail="Joining a season needs an account."
        next="/seasons"
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const bundle = await loadSeasonBundle();
  const closedText = bundle.config.registrationClosedText ?? "Registration closed when this season started.";
  const showHub = !bundle.needsSql && !bundle.failed;
  const today = seasonToday();
  const nextSeason = bundle.failed || showHub ? null : nextSeasonCountdown(bundle.seasons, today);

  return (
    <div className="stack seasons-page">
      {bundle.needsSql ? <SqlPaste /> : null}
      {!bundle.needsSql && bundle.needsCalendarSql ? <CalendarSqlPaste /> : null}
      {bundle.failed ? <p className="card">Seasons could not be loaded. Refresh and try again.</p> : null}
      {nextSeason ? <p className="season-countdown">{nextSeason.label}</p> : null}
      {showHub ? (
        <SeasonHub
          seasons={bundle.seasons}
          entries={bundle.entries}
          admin={session.profile.role === "admin"}
          closedText={closedText}
          rankNote={bundle.config.tgDirectText}
          reviewLabel={bundle.config.reviewLabel}
          baselineDays={bundle.config.baselineDays}
          today={today}
        />
      ) : null}
      <MedicalDisclaimer />
    </div>
  );
}
