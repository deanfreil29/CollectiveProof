import Link from "next/link";

import { type ProofStanding } from "@/lib/reviews/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export function RankCard({
  standing,
  needsSql,
  failed,
}: {
  standing: ProofStanding | null;
  needsSql: boolean;
  failed: boolean;
}) {
  const ready = !needsSql && !failed ? standing : null;

  return (
    <section className="standing-card" aria-labelledby="your-ranking">
      <h2 id="your-ranking">Your ranking</h2>
      {needsSql ? <p className="standing-status">{MEMBER_UNAVAILABLE}</p> : null}
      {!needsSql && failed ? <p className="standing-status">Your rank could not be loaded.</p> : null}
      {ready ? <StandingBody standing={ready} /> : null}
    </section>
  );
}

function StandingBody({ standing }: { standing: ProofStanding }) {
  const goals = [
    { key: "bp140", earned: standing.bp140, label: "BP < 140/90" },
    { key: "bp130", earned: standing.bp130, label: "BP < 130/80" },
    { key: "ldl100", earned: standing.ldl100, label: "LDL < 100" },
    { key: "ldl70", earned: standing.ldl70, label: "LDL < 70" },
    { key: "ldl55", earned: standing.ldl55, label: "LDL < 55" },
  ];

  return (
    <>
      <p className="standing-place">
        {standing.rank === null ? "You are not ranked yet." : `You are #${standing.rank} of ${standing.total}`}
      </p>
      <p className="standing-meta">
        {standing.score} {standing.score === 1 ? "point" : "points"}
      </p>
      {standing.rank === null ? <p className="standing-meta">{rankedMembers(standing.total)}</p> : null}
      <ul className="standing-badges" aria-label="Badges">
        {goals.map((goal) => (
          <li key={goal.key} className={goal.earned ? "is-earned" : undefined}>
            <span className="sr-only">{goal.earned ? "Earned. " : "Not earned. "}</span>
            {goal.label}
          </li>
        ))}
        <li className={standing.completed > 0 ? "is-earned" : undefined}>
          <span className="sr-only">{standing.completed > 0 ? "Earned. " : "Not earned. "}</span>
          {standing.completed} completed {standing.completed === 1 ? "challenge" : "challenges"}
        </li>
      </ul>
      <p className="standing-note">
        This place uses the same scoring as the Proof Board. Raw readings stay private.
      </p>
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
