import Link from "next/link";

import { Photo } from "@/components/photo";
import { DraftNote } from "@/components/sql-paste";
import { nextSeasonCountdown, seasonQuarterName, type SeasonQuarterName } from "@/lib/seasons/countdown";
import {
  baselineWindow,
  countdownCopy,
  formatSeasonDate,
  openBaselineWindow,
  pickCurrentSeason,
  seasonFlair,
  seasonPhase,
  seasonToday,
} from "@/lib/seasons/rules";
import { PHASE_LABEL, type SeasonEntryRow, type SeasonRow } from "@/lib/seasons/types";

const SEASON_PHOTOS: Record<SeasonQuarterName, string> = {
  Winter: "/seasons/season-winter.jpg",
  Spring: "/seasons/season-spring.jpg",
  Summer: "/seasons/season-summer.jpg",
  Fall: "/seasons/season-fall.jpg",
};

export function SeasonHub({
  seasons,
  entries,
  admin,
  closedText,
  rankNote,
  reviewLabel,
  baselineDays,
  today = seasonToday(),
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
  const nextSeason = nextSeasonCountdown(seasons, today);
  const registering = seasons
    .filter((season) => seasonPhase(season, today) === "registration")
    .sort((left, right) => left.startsOn.localeCompare(right.startsOn));
  const current = pickCurrentSeason(seasons, today);
  const lead = registering.filter((season) => season.id !== current?.id);
  const shown = new Set<string>([...lead.map((season) => season.id), ...(current ? [current.id] : [])]);
  const rest = seasons.filter((season) => !shown.has(season.id));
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
      <p className="catalog-lead">
        Seasons are 12-week blocks for lowering blood pressure, cholesterol, or both. You enter your starting number
        and compete in a cohort of people who started near you. The board ranks reaching a target first, then percent
        drop. Each season also crowns the biggest blood pressure drop and the biggest cholesterol drop.
      </p>
      {nextSeason ? <p className="season-countdown">{nextSeason.label}</p> : null}
      {seasons.length === 0 ? (
        <section className="card stack">
          <h2>No seasons yet</h2>
          <p>
            Each season starts on the first day of a calendar quarter (January 1, April 1, July 1, or October 1) and
            runs 12 weeks. The retest window runs from the last 2 weeks of the season to the end of the quarter.
            Enrollment opens 28 days before the start.
          </p>
          {admin ? (
            <Link className="btn-primary" href="/admin/seasons">
              Seasons desk
            </Link>
          ) : null}
        </section>
      ) : null}
      {lead.length > 0 ? (
        <section className="stack" aria-labelledby="open-seasons-title">
          <h2 id="open-seasons-title">Open for registration</h2>
          {lead.map((season) => (
            <SeasonCard
              key={season.id}
              season={season}
              entries={entries.filter((item) => item.seasonId === season.id)}
              today={today}
              closedText={closedText}
              rankNote={rankNote}
              reviewLabel={reviewLabel}
              baselineDays={baselineDays}
            />
          ))}
        </section>
      ) : null}
      {current ? (
        <SeasonCard
          season={current}
          entries={entries.filter((item) => item.seasonId === current.id)}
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
              entries={entries.filter((item) => item.seasonId === season.id)}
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
              entries={entries.filter((item) => item.seasonId === season.id)}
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
  entries,
  today,
  closedText,
  rankNote,
  reviewLabel,
  baselineDays,
  current = false,
}: {
  season: SeasonRow;
  entries: SeasonEntryRow[];
  today: string;
  closedText: string;
  rankNote: string | null;
  reviewLabel: string;
  baselineDays: number | null;
  current?: boolean;
}) {
  const phase = seasonPhase(season, today);
  const entered = entries.length > 0;
  const cholesterol = entries.find((item) => item.condition === "cholesterol");
  const fullWindow = baselineWindow(season.startsOn, baselineDays);
  const openWindow = openBaselineWindow(season.startsOn, baselineDays, today);
  const quarter = seasonQuarterName(season.name, season.startsOn);
  const photo = SEASON_PHOTOS[quarter];

  return (
    <article className={`season-card season-card-${quarter.toLowerCase()}`}>
      <Photo className="season-card-photo" src={photo} alt="" />
      <div className="season-card-shade" aria-hidden="true" />
      <div className="season-card-body">
        <div className="season-card-copy stack">
          <p className="home-kicker">{current ? "Current season" : "Season"}</p>
          <h2>{season.name}</h2>
          <p>
            <strong>{PHASE_LABEL[phase]}.</strong> {countdownCopy(season, today)}
          </p>
          <p>
            {formatSeasonDate(season.startsOn)} to {formatSeasonDate(season.endsOn)}
          </p>
          {phase === "upcoming" ? <p>Registration opens {formatSeasonDate(season.registrationOpens)}.</p> : null}
          {entries.map((item) => (
            <p key={item.id} className="season-flair">
              {seasonFlair(season.name, item.bibNumber)} ·{" "}
              {item.condition === "blood_pressure" ? "Blood pressure" : "Cholesterol"}
            </p>
          ))}
          {cholesterol ? (
            <>
              {cholesterol.rankable ? null : (
                <>
                  {rankNote ? <p>{rankNote}</p> : null}
                  <DraftNote label={reviewLabel} />
                </>
              )}
            </>
          ) : null}
          {!entered && phase === "registration" && !openWindow ? (
            <p>
              {fullWindow
                ? `Blood pressure sign-up is open. Cholesterol sign-up needs a lab from ${formatSeasonDate(fullWindow.start)} through ${formatSeasonDate(fullWindow.end)}.`
                : "Blood pressure sign-up is open. The cholesterol lab window is not configured yet."}
            </p>
          ) : null}
          {!entered && phase === "registration" && !fullWindow ? <DraftNote label={reviewLabel} /> : null}
          {!entered && phase !== "registration" && phase !== "upcoming" ? <p>{closedText}</p> : null}
        </div>
        {entered ? (
          <Link className="btn-primary btn-block" href={`/seasons/${season.slug}`}>
            Open your season
          </Link>
        ) : phase === "registration" ? (
          <Link className="btn-primary btn-block" href={`/seasons/${season.slug}/register`}>
            Sign-Up Now
          </Link>
        ) : (
          <button type="button" className="btn-primary btn-block season-signup" disabled>
            Sign-Up Now
          </button>
        )}
      </div>
    </article>
  );
}
