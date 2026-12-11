import Link from "next/link";

import { StandingBadges } from "@/components/standing-badges";
import { type ProofStanding } from "@/lib/reviews/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export function RankCard({
  standing,
  needsSql,
  failed,
  sample = false,
}: {
  standing: ProofStanding | null;
  needsSql: boolean;
  failed: boolean;
  sample?: boolean;
}) {
  const ready = !needsSql && !failed ? standing : null;

  return (
    <section className="standing-card" aria-labelledby="your-ranking">
      <h2 id="your-ranking">{sample ? "Sample ranking" : "Your ranking"}</h2>
      {needsSql ? <p className="standing-status">{MEMBER_UNAVAILABLE}</p> : null}
      {!needsSql && failed ? <p className="standing-status">Your rank could not be loaded.</p> : null}
      {ready ? <StandingBody standing={ready} /> : null}
    </section>
  );
}

function StandingBody({ standing }: { standing: ProofStanding }) {
  const optedOut = standing.leaderboardOptOut === true;
  const rank = standing.rank ?? null;
  const total = Number(standing.total) || 0;
  const score = Number(standing.score) || 0;

  return (
    <>
      <p className="standing-place">
        {optedOut
          ? "Off the leaderboard"
          : rank === null
            ? "Not ranked yet"
            : `# ${rank} of ${total}`}
        <span className="standing-points">
          {score} {score === 1 ? "point" : "points"}
        </span>
      </p>
      {optedOut ? (
        <p className="standing-meta">
          Your username is hidden on the Proof Board. Shared readings still count in community totals.{" "}
          <Link href="/settings">Change this in Settings</Link>
        </p>
      ) : rank === null ? (
        <p className="standing-meta">{rankedMembers(total)}</p>
      ) : null}
      <StandingBadges badges={standing} layout="grid" />
      <Link className="standing-link" href="/reviews">
        Proof Board
        <LinkArrow />
      </Link>
    </>
  );
}

function LinkArrow() {
  return (
    <svg className="link-arrow" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function rankedMembers(total: number) {
  if (total === 1) {
    return "1 member is ranked.";
  }

  return `${total} members are ranked.`;
}
