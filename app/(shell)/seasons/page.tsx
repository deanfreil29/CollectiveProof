import type { Metadata } from "next";

import { SeasonHub } from "@/components/season-hub";
import { CalendarSqlPaste, PublicBrowseSqlPaste, SqlPaste } from "@/components/sql-paste";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { nextSeasonCountdown } from "@/lib/seasons/countdown";
import { loadSeasonBundle } from "@/lib/seasons/load";
import { seasonToday } from "@/lib/seasons/rules";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Seasons",
  "Join a 12-week Collective Proof season for blood pressure, cholesterol, or both.",
  { path: "/seasons" },
);

export default async function SeasonsPage() {
  const session = await getSessionState();
  const setup = process.env.NEXT_PUBLIC_APP_ENV !== "live";
  const guest = session.status === "anonymous";

  if (session.status !== "anonymous" && session.status !== "ready") {
    return null;
  }

  const bundle = await loadSeasonBundle(guest ? { publicOnly: true } : undefined);
  const closedText = bundle.config.registrationClosedText ?? "Registration closed when this season started.";
  const showHub = !bundle.needsSql && !bundle.failed;
  const today = seasonToday();
  const nextSeason = bundle.failed || showHub ? null : nextSeasonCountdown(bundle.seasons, today);

  return (
    <div className="stack seasons-page">
      {bundle.needsSql ? guest ? <PublicBrowseSqlPaste setup={setup} /> : <SqlPaste setup={setup} /> : null}
      {!bundle.needsSql && bundle.needsCalendarSql ? <CalendarSqlPaste setup={setup} /> : null}
      {bundle.failed ? <p className="card">Seasons could not be loaded. Refresh and try again.</p> : null}
      {nextSeason ? <p className="season-countdown">{nextSeason.label}</p> : null}
      {showHub ? (
        <SeasonHub
          seasons={bundle.seasons}
          entries={guest ? [] : bundle.entries}
          admin={session.status === "ready" && session.profile.role === "admin"}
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
