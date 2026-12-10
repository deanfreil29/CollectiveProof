import Link from "next/link";

import { formatPercentDrop } from "@/lib/seasons/present";
import { bibLabel } from "@/lib/seasons/rules";
import {
  CONDITION_LABEL,
  type SeasonAward,
  type SeasonBoard,
  type SeasonCohort,
  type SeasonCondition,
} from "@/lib/seasons/types";

export type SeasonBoardView = SeasonCondition | "points";

export function SeasonBoards({
  slug,
  seasonName,
  board,
  view,
  cohort,
}: {
  slug: string;
  seasonName: string;
  board: SeasonBoard;
  view: SeasonBoardView;
  cohort: string | null;
}) {
  if (!board.canView) {
    return (
      <section className="card stack" aria-labelledby="season-board-title">
        <h2 id="season-board-title">Season board</h2>
        <p>Season boards are for people entered in this season.</p>
      </section>
    );
  }

  const tabs: { id: SeasonBoardView; label: string }[] = [
    ...board.boards.map((item) => ({ id: item.condition, label: CONDITION_LABEL[item.condition] })),
    { id: "points" as const, label: "Proof points" },
  ];
  const href = (nextView: SeasonBoardView, nextCohort: string | null = null) =>
    `/seasons/${slug}?board=${nextView}${nextCohort ? `&cohort=${nextCohort}` : ""}#board`;

  return (
    <section className="card stack season-board" id="board" aria-labelledby="season-board-title">
      <h2 id="season-board-title">{board.final ? "Official results" : "Live standings"}</h2>
      {board.boards.length === 0 ? <p>No one has entered this season yet.</p> : null}
      <nav className="chip-row" aria-label="Boards">
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            className="season-tab"
            href={href(tab.id)}
            aria-current={tab.id === view ? "page" : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {view === "points" ? (
        <PointsBoard board={board} cohort={cohort} href={href} />
      ) : (
        <ConditionBoard board={board} condition={view} cohort={cohort} href={href} seasonName={seasonName} />
      )}
    </section>
  );
}

function CohortChips({
  cohorts,
  cohort,
  minimum,
  link,
}: {
  cohorts: SeasonCohort[];
  cohort: string | null;
  minimum: number;
  link: (key: string | null) => string;
}) {
  const filled = cohorts.filter((item) => item.size > 0);

  if (filled.length === 0) {
    return null;
  }

  return (
    <nav className="season-cohorts" aria-label="Cohorts">
      <Link className="season-tab" href={link(null)} aria-current={cohort === null ? "page" : undefined}>
        Everyone
      </Link>
      {filled.map((item) =>
        item.shown ? (
          <Link
            key={item.key}
            className="season-tab"
            href={link(item.key)}
            aria-current={cohort === item.key ? "page" : undefined}
          >
            {item.label} ({item.size})
          </Link>
        ) : (
          <span key={item.key} className="season-tab is-waiting">
            {item.label}. {item.size} entered, needs {minimum} for its own board
          </span>
        ),
      )}
    </nav>
  );
}

function AwardLine({ title, award, final }: { title: string; award: SeasonAward; final: boolean }) {
  return (
    <li>
      <strong>{title}</strong>
      <span>
        {award.username} ({bibLabel(award.bibNumber)}){award.isMe ? ", you" : ""}.{" "}
        {formatPercentDrop(award.dropPct)}. {final ? "Winner." : "Leading for now."}
      </span>
    </li>
  );
}

function ConditionBoard({
  board,
  condition,
  cohort,
  href,
  seasonName,
}: {
  board: SeasonBoard;
  condition: SeasonCondition;
  cohort: string | null;
  href: (view: SeasonBoardView, cohort?: string | null) => string;
  seasonName: string;
}) {
  const data = board.boards.find((item) => item.condition === condition);

  if (!data) {
    return <p>No one has entered {CONDITION_LABEL[condition].toLowerCase()} for {seasonName} yet.</p>;
  }

  const activeCohort = data.cohorts.find((item) => item.key === cohort && item.shown) ?? null;
  const rows = activeCohort ? data.rows.filter((row) => row.cohortKey === activeCohort.key) : data.rows;
  const dropTitle = condition === "blood_pressure" ? "Biggest BP drop" : "Biggest cholesterol drop";
  const cohortLabel = (key: string | null) => data.cohorts.find((item) => item.key === key)?.label ?? "Cohort";

  return (
    <div className="stack">
      <p className="stat-note">
        Ranked by finish target first, then by percent drop from each person&apos;s starting number. Cohorts group people
        who started near the same number. Only percent changes are shown, never anyone&apos;s readings.
      </p>
      {data.award || data.cohortAwards.length > 0 ? (
        <ul className="season-awards" aria-label="Awards">
          {data.award ? <AwardLine title={`${dropTitle}, whole season`} award={data.award} final={board.final} /> : null}
          {data.cohortAwards.map((award) => (
            <AwardLine
              key={award.cohortKey ?? award.username}
              title={`${dropTitle}: ${cohortLabel(award.cohortKey)}`}
              award={award}
              final={board.final}
            />
          ))}
        </ul>
      ) : null}
      <CohortChips
        cohorts={data.cohorts}
        cohort={activeCohort?.key ?? null}
        minimum={board.minDivisionSize}
        link={(key) => href(condition, key)}
      />
      {rows.length === 0 ? (
        <p>
          No one is on this board yet. {data.entrants} {data.entrants === 1 ? "person has" : "people have"} entered.
          Standings show once people log readings during the season.
        </p>
      ) : (
        <ol className="leader-list season-rows">
          {rows.map((row) => (
            <li key={`${row.username}-${row.bibNumber}`} className={row.isMe ? "is-me" : undefined}>
              <span className="leader-place">{activeCohort ? row.cohortRank : row.rank}</span>
              <span className="leader-person">
                <strong>
                  {row.username}
                  {row.isMe ? " (you)" : ""}
                </strong>
                <span>
                  {bibLabel(row.bibNumber)} · {row.tierLabel ?? "No target reached yet"} ·{" "}
                  {formatPercentDrop(row.dropPct)}
                  {row.official ? "" : " · live"}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {data.entrants > data.placed ? (
        <p className="stat-note">
          {data.entrants - data.placed} of {data.entrants} entries are waiting on readings or a review.
        </p>
      ) : null}
    </div>
  );
}

function PointsBoard({
  board,
  cohort,
  href,
}: {
  board: SeasonBoard;
  cohort: string | null;
  href: (view: SeasonBoardView, cohort?: string | null) => string;
}) {
  const cohorts = board.boards.flatMap((item) => item.cohorts.filter((entry) => entry.shown));
  const active = cohorts.find((item) => item.key === cohort) ?? null;
  const filtered = board.points.filter((row) =>
    !active ? true : row.cholesterolCohort === active.key || row.bpCohort === active.key,
  );
  const rows = filtered.map((row) => ({ ...row, place: filtered.findIndex((item) => item.score === row.score) + 1 }));

  return (
    <div className="stack">
      <p className="stat-note">
        The Proof Board score, counting only what happened during this season: challenge completion, challenges joined,
        days continued, and whether readings logged this season meet a benchmark.
      </p>
      <CohortChips
        cohorts={board.boards.flatMap((item) => item.cohorts)}
        cohort={active?.key ?? null}
        minimum={board.minDivisionSize}
        link={(key) => href("points", key)}
      />
      {rows.length === 0 ? (
        <p>No points yet.</p>
      ) : (
        <ol className="leader-list season-rows">
          {rows.map((row) => {
            return (
              <li key={row.username} className={row.isMe ? "is-me" : undefined}>
                <span className="leader-place">{row.place}</span>
                <span className="leader-person">
                  <strong>
                    {row.username}
                    {row.isMe ? " (you)" : ""}
                  </strong>
                  <span>
                    {row.score} {row.score === 1 ? "point" : "points"}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
