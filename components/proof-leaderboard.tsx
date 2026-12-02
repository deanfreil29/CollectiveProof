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
                  {row.score} points · {row.completion}% complete · {row.challenges}{" "}
                  {row.challenges === 1 ? "challenge" : "challenges"}
                  {row.extraDays > 0 ? ` · ${row.extraDays} extra ${row.extraDays === 1 ? "day" : "days"}` : ""}
                </span>
                <span className="leader-marks">{marks(row).join(" · ") || "No benchmark yet"}</span>
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </aside>
  );
}

function marks(row: LeaderRow) {
  const marks: string[] = [];

  if (row.bp === "130") {
    marks.push("BP < 130/80");
  } else if (row.bp === "140") {
    marks.push("BP < 140/90");
  }

  if (row.ldl === "55") {
    marks.push("LDL < 55");
  } else if (row.ldl === "70") {
    marks.push("LDL < 70");
  } else if (row.ldl === "100") {
    marks.push("LDL < 100");
  }

  return marks;
}
