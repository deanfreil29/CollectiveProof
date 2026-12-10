import { StandingBadges, type BadgeState } from "@/components/standing-badges";
import { type LeaderRow } from "@/lib/reviews/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export function ProofLeaderboard({
  rows,
  needsSql,
  failed,
}: {
  rows: LeaderRow[];
  needsSql: boolean;
  failed: boolean;
}) {
  return (
    <aside className="leader-card" aria-label="Leader board">
      <h2>Leader board</h2>
      <p className="leader-note">
        Top 10 by completion, challenges joined, days continued after a challenge, and whether the latest readings meet a
        benchmark. The readings themselves stay off this board.
      </p>
      {needsSql ? <p className="leader-status">{MEMBER_UNAVAILABLE}</p> : null}
      {failed ? <p className="leader-status">Ranks could not be loaded. Refresh and try again.</p> : null}
      {!needsSql && !failed && rows.length === 0 ? (
        <p className="leader-status">No ranks yet. Check in, join a challenge, or log a reading to appear here.</p>
      ) : null}
      {rows.length > 0 ? (
        <ol className="leader-list">
          {rows.map((row) => (
            <li key={row.username}>
              <span className="leader-place">{row.rank}</span>
              <span className="leader-person">
                <strong>{row.username}</strong>
                <span>
                  {row.score} {row.score === 1 ? "point" : "points"}
                  {row.extraDays > 0 ? ` · ${row.extraDays} extra ${row.extraDays === 1 ? "day" : "days"}` : ""}
                </span>
                <StandingBadges badges={badges(row)} label={`${row.username} badges`} />
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </aside>
  );
}

function badges(row: LeaderRow): BadgeState {
  return {
    bp140: row.bp === "140" || row.bp === "130",
    bp130: row.bp === "130",
    ldl100: row.ldl === "100" || row.ldl === "70" || row.ldl === "55",
    ldl70: row.ldl === "70" || row.ldl === "55",
    ldl55: row.ldl === "55",
    tg150: row.tg150,
    apob100: row.apob100,
    apob80: row.apob80,
    apob65: row.apob65,
    completed: row.completed,
  };
}
