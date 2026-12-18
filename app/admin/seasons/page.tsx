import type { Metadata } from "next";

import { SeasonAdminForm } from "@/components/season-admin-form";
import { SeasonReviewClear } from "@/components/season-review-clear";
import { CalendarSqlPaste, SqlPaste } from "@/components/sql-paste";
import { getSessionState } from "@/lib/auth/session";
import { loadSeasonBundle, loadSeasonStaffView } from "@/lib/seasons/load";
import { formatPercentDrop } from "@/lib/seasons/present";
import { bibLabel, formatSeasonDate, seasonPhase, seasonToday } from "@/lib/seasons/rules";
import { MARKER_LABEL, PHASE_LABEL, SEASONS_FULL_SQL_FILE, SEASONS_FULL_SQL_MESSAGE } from "@/lib/seasons/types";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta("Seasons", "Collective Proof admin: seasons.");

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

  const [bundle, staff] = await Promise.all([loadSeasonBundle(), loadSeasonStaffView()]);
  const today = seasonToday();
  const setup = process.env.NEXT_PUBLIC_APP_ENV !== "live";
  const counts = staff.state === "ready" ? staff.counts : {};

  return (
    <div className="stack">
      <h1>Seasons</h1>
      {bundle.needsSql ? <SqlPaste setup={setup} /> : null}
      {!bundle.needsSql && bundle.needsCalendarSql ? <CalendarSqlPaste setup={setup} /> : null}
      {!bundle.needsSql && staff.state === "sql" ? (
        <section className="card stack">
          <p>{SEASONS_FULL_SQL_MESSAGE}</p>
          {setup ? (
            <p>
              <code>{SEASONS_FULL_SQL_FILE}</code>
            </p>
          ) : null}
        </section>
      ) : null}
      {bundle.failed ? <p>Seasons could not be loaded. Refresh and try again.</p> : null}
      {staff.state === "ready" ? (
        <section className="card stack" aria-labelledby="season-reviews-title">
          <h2 id="season-reviews-title">Results to check</h2>
          {staff.reviews.length === 0 ? (
            <p>Nothing to check. Very large cholesterol drops land here before they are ranked.</p>
          ) : (
            <>
              <p>
                These cholesterol drops are larger than the outlier limits in season settings. Check that the numbers
                and units look right before they are ranked.
              </p>
              <ul className="stack">
                {staff.reviews.map((review) => (
                  <li key={review.entryId} className="card stack">
                    <p>
                      <strong>
                        {review.username} {bibLabel(review.bibNumber)}
                      </strong>
                      , {review.seasonName}
                    </p>
                    <p>
                      {MARKER_LABEL[review.marker]} {review.baseline ?? "?"} to {review.latest ?? "?"} mg/dL.{" "}
                      {formatPercentDrop(review.dropPct)}. {review.onMeds ? "Lipid medicine logged." : "No lipid medicine logged."}
                    </p>
                    <SeasonReviewClear entryId={review.entryId} username={review.username} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      ) : null}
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
              {counts[season.id] ? (
                <p>
                  Entries: {counts[season.id].bloodPressure} blood pressure, {counts[season.id].cholesterol} cholesterol.
                </p>
              ) : null}
              <p>Registration opens {formatSeasonDate(season.registrationOpens)}.</p>
              <p>
                Season {formatSeasonDate(season.startsOn)} to {formatSeasonDate(season.endsOn)}.
              </p>
              <p>
                Retest window {formatSeasonDate(season.ldlFinishWindowStart)} through{" "}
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
