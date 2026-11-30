import Link from "next/link";

import { DraftNote } from "@/components/sql-paste";
import {
  baselineWindow,
  countdownCopy,
  formatSeasonDate,
  openBaselineWindow,
  pickCurrentSeason,
  seasonFlair,
  seasonPhase,
  utcToday,
} from "@/lib/seasons/rules";
import { PHASE_LABEL, type SeasonEntryRow, type SeasonRow } from "@/lib/seasons/types";

export function SeasonHub({
  seasons,
  entries,
  admin,
  closedText,
  rankNote,
  reviewLabel,
  baselineDays,
  today = utcToday(),
}: {
  seasons: SeasonRow[];
  entries: SeasonEntryRow[];
  admin: boolean;
  closedText: string;
  rankNote: string | null;
  reviewLabel: string;
  baselineDays: number | null;
  today?: string;
}) {
  const current = pickCurrentSeason(seasons, today);
  const rest = seasons.filter((season) => season.id !== current?.id);
  const past = rest
    .filter((season) => {
      const phase = seasonPhase(season, today);
      return phase === "finishing" || phase === "final";
    })
    .sort((left, right) => right.endsOn.localeCompare(left.endsOn));
  const others = rest
    .filter((season) => !past.some((item) => item.id === season.id))
    .sort((left, right) => left.startsOn.localeCompare(right.startsOn));

  return (
    <div className="stack">
      <h1 className="page-title">Seasons</h1>
      {seasons.length === 0 ? (
        <section className="card stack">
          <h2>No seasons yet</h2>
          <p>An admin creates a season from the review desk. Nothing is filled in until they type the name and dates.</p>
          {admin ? (
            <Link className="btn-primary" href="/admin/seasons">
              Create a season
            </Link>
          ) : null}
        </section>
      ) : null}
      {current ? (
        <SeasonCard
          season={current}
          entry={entries.find((item) => item.seasonId === current.id)}
          today={today}
          closedText={closedText}
          rankNote={rankNote}
          reviewLabel={reviewLabel}
          baselineDays={baselineDays}
          current
        />
      ) : null}
      {others.length > 0 ? (
        <section className="stack" aria-labelledby="other-seasons-title">
          <h2 id="other-seasons-title">Other seasons</h2>
          {others.map((season) => (
            <SeasonCard
              key={season.id}
              season={season}
              entry={entries.find((item) => item.seasonId === season.id)}
              today={today}
              closedText={closedText}
              rankNote={rankNote}
              reviewLabel={reviewLabel}
              baselineDays={baselineDays}
            />
          ))}
        </section>
      ) : null}
      {past.length > 0 ? (
        <section className="stack" aria-labelledby="past-seasons-title">
          <h2 id="past-seasons-title">Past seasons</h2>
          {past.map((season) => (
            <SeasonCard
              key={season.id}
              season={season}
              entry={entries.find((item) => item.seasonId === season.id)}
              today={today}
              closedText={closedText}
              rankNote={rankNote}
              reviewLabel={reviewLabel}
              baselineDays={baselineDays}
            />
          ))}
        </section>
      ) : null}
    </div>
  );
}

function SeasonCard({
  season,
  entry,
  today,
  closedText,
  rankNote,
  reviewLabel,
  baselineDays,
  current = false,
}: {
  season: SeasonRow;
  entry: SeasonEntryRow | undefined;
  today: string;
  closedText: string;
  rankNote: string | null;
  reviewLabel: string;
  baselineDays: number | null;
  current?: boolean;
}) {
  const phase = seasonPhase(season, today);
  const cholesterol = entry?.condition === "cholesterol" ? entry : undefined;
  const fullWindow = baselineWindow(season.startsOn, baselineDays);
  const openWindow = openBaselineWindow(season.startsOn, baselineDays, today);

  return (
    <article className="card stack">
      <p className="home-kicker">{current ? "Current season" : "Season"}</p>
      <h2>{season.name}</h2>
      <p>
        <strong>{PHASE_LABEL[phase]}.</strong> {countdownCopy(season, today)}
      </p>
      <p>
        {formatSeasonDate(season.startsOn)} to {formatSeasonDate(season.endsOn)}
      </p>
      {phase === "upcoming" ? <p>Registration opens {formatSeasonDate(season.registrationOpens)}.</p> : null}
      {cholesterol ? (
        <>
          <p className="season-flair">{seasonFlair(season.name, cholesterol.bibNumber)}</p>
          {cholesterol.rankable ? null : (
            <>
              {rankNote ? <p>{rankNote}</p> : null}
              <DraftNote label={reviewLabel} />
            </>
          )}
        </>
      ) : null}
      {!cholesterol && phase === "registration" && openWindow ? (
        <Link className="btn-primary btn-block" href={`/seasons/${season.slug}/register`}>
          Join
        </Link>
      ) : null}
      {!cholesterol && phase === "registration" && !openWindow ? (
        <p>
          {fullWindow
            ? `The baseline window has not started. It runs from ${formatSeasonDate(fullWindow.start)} through ${formatSeasonDate(fullWindow.end)}.`
            : "The baseline window is not configured yet."}
        </p>
      ) : null}
      {!cholesterol && phase === "registration" && !fullWindow ? <DraftNote label={reviewLabel} /> : null}
      {!cholesterol && phase !== "registration" && phase !== "upcoming" ? <p>{closedText}</p> : null}
    </article>
  );
}
