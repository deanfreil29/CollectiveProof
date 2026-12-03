import type { Metadata } from "next";

import { SeasonAdminForm } from "@/components/season-admin-form";
import { CalendarSqlPaste, SqlPaste } from "@/components/sql-paste";
import { getSessionState } from "@/lib/auth/session";
import { loadSeasonBundle } from "@/lib/seasons/load";
import { formatSeasonDate, seasonPhase, seasonToday } from "@/lib/seasons/rules";
import { PHASE_LABEL } from "@/lib/seasons/types";

export const metadata: Metadata = { title: "Seasons" };

export default async function AdminSeasonsPage() {
  const session = await getSessionState();

  if (session.status !== "ready" || session.profile.role !== "admin") {
    return (
      <div className="stack">
        <h1>Seasons</h1>
        <p>Only an admin can create a season.</p>
      </div>
    );
  }

  const bundle = await loadSeasonBundle();
  const today = seasonToday();
  const setup = process.env.NEXT_PUBLIC_APP_ENV !== "live";

  return (
    <div className="stack">
      <h1>Seasons</h1>
      {bundle.needsSql ? <SqlPaste setup={setup} /> : null}
      {!bundle.needsSql && bundle.needsCalendarSql ? <CalendarSqlPaste setup={setup} /> : null}
      {bundle.failed ? <p>Seasons could not be loaded. Refresh and try again.</p> : null}
      {bundle.needsSql || bundle.failed ? null : (
        <>
          {bundle.seasons.length === 0 ? (
            <p>No seasons yet. You do not type the next quarter. The calendar SQL adds it.</p>
          ) : (
            <p>Saved seasons stay as they are. The calendar SQL does not overwrite their dates.</p>
          )}
          {bundle.seasons.map((season) => (
            <article key={season.id} className="card stack">
              <h2>{season.name}</h2>
              <p>
                {season.slug}. <strong>{PHASE_LABEL[seasonPhase(season, today)]}.</strong>
              </p>
              <p>Registration opens {formatSeasonDate(season.registrationOpens)}.</p>
              <p>
                {formatSeasonDate(season.startsOn)} to {formatSeasonDate(season.endsOn)}.
              </p>
              <p>
                LDL finish window {formatSeasonDate(season.ldlFinishWindowStart)} through{" "}
                {formatSeasonDate(season.ldlFinishWindowEnd)}.
              </p>
              <p>Official results {formatSeasonDate(season.officialResultsOn)}.</p>
            </article>
          ))}
          <SeasonAdminForm />
        </>
      )}
    </div>
  );
}
