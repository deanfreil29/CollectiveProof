import Link from "next/link";

import { formatProofWin } from "@/lib/engagement/present";
import type { ProofWin } from "@/lib/engagement/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export function ProofWins({
  wins,
  needsSql,
  failed,
}: {
  wins: ProofWin[];
  needsSql: boolean;
  failed: boolean;
}) {
  return (
    <section className="proof-wins card stack" aria-labelledby="proof-wins-title">
      <div>
        <h2 id="proof-wins-title">Recent wins</h2>
        <p className="stat-note">Anonymous results from members who finished a challenge and shared pooled numbers.</p>
      </div>
      {needsSql ? <p className="leader-status">{MEMBER_UNAVAILABLE}</p> : null}
      {failed ? <p className="leader-status">Wins could not be loaded. Refresh and try again.</p> : null}
      {!needsSql && !failed && wins.length === 0 ? (
        <p className="leader-status">No shared finishes yet. Complete a challenge and allow pooled results to appear here.</p>
      ) : null}
      {wins.length > 0 ? (
        <ul className="proof-win-list">
          {wins.map((win) => (
            <li key={`${win.missionSlug}-${win.endedAt}-${win.absolute}`}>
              <Link href={`/reviews/mission/${win.missionSlug}`}>{formatProofWin(win)}</Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
