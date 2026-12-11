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
        Top 10 by points. Lab values and badges stay off this board. You can opt out in Settings; that does
        not remove shared readings from community totals.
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
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </aside>
  );
}
