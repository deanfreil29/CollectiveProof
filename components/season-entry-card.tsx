import Link from "next/link";

import { DraftNote } from "@/components/sql-paste";
import { entryStatusCopy, formatEntryValue, formatOwnDrop } from "@/lib/seasons/present";
import { formatSeasonDate, seasonFlair } from "@/lib/seasons/rules";
import { CONDITION_LABEL, type SeasonBoard, type SeasonMine, type SeasonRow } from "@/lib/seasons/types";

export function SeasonEntryCard({
  entry,
  season,
  board,
  tgDirectText,
  reviewLabel,
  children,
}: {
  entry: SeasonMine;
  season: SeasonRow;
  board: SeasonBoard;
  tgDirectText: string | null;
  reviewLabel: string;
  children?: React.ReactNode;
}) {
  const baseline = formatEntryValue(entry, "baseline");
  const latest = formatEntryValue(entry, "latest");
  const drop = formatOwnDrop(entry);
  const status = entryStatusCopy(
    entry,
    season,
    board.today,
    { bpBaselineDays: board.bpBaselineDays, bpFinishDays: board.bpFinishDays, bpMinDays: board.bpMinDays },
    tgDirectText,
  );
  const logsBp = entry.marker === "bp" && !board.final;

  return (
    <article className="card stack season-entry" aria-label={`${CONDITION_LABEL[entry.condition]} entry`}>
      <p className="home-kicker">{CONDITION_LABEL[entry.condition]}</p>
      <h2 className="season-flair">{seasonFlair(season.name, entry.bibNumber)}</h2>
      {entry.cohortLabel ? (
        <p>
          <strong>Your cohort:</strong> {entry.cohortLabel}. {entry.cohortSize}{" "}
          {entry.cohortSize === 1 ? "person" : "people"}.
        </p>
      ) : null}
      <dl className="season-numbers">
        <div>
          <dt>Starting</dt>
          <dd>{baseline ?? "Not yet"}</dd>
        </div>
        <div>
          <dt>{entry.official ? "Finish" : "Latest"}</dt>
          <dd>
            {latest ?? "Not yet"}
            {latest && entry.latestOn ? <span className="stat-note"> {formatSeasonDate(entry.latestOn)}</span> : null}
          </dd>
        </div>
        <div>
          <dt>Change</dt>
          <dd>{drop ?? "Not yet"}</dd>
        </div>
        <div>
          <dt>Target</dt>
          <dd>{entry.tierLabel ?? (latest ? "None reached yet" : "Not yet")}</dd>
        </div>
      </dl>
      <p className="season-status">{status}</p>
      {entry.status === "not_rankable" ? <DraftNote label={reviewLabel} /> : null}
      {!board.final ? <p className="stat-note">Only you can see your numbers. The board shows percent change only.</p> : null}
      {logsBp ? (
        <Link className="btn-secondary btn-block" href="/missions/log">
          Log a blood pressure reading
        </Link>
      ) : null}
      {children}
    </article>
  );
}
