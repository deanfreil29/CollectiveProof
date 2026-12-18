"use client";

import { ConditionToggle } from "@/components/condition-toggle";
import type { LeaderRow, ProofStanding } from "@/lib/reviews/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

type Condition = "blood_pressure" | "cholesterol";

const PREVIEW = 8;

export function ProofLeaderboard({
  rows,
  standing,
  username,
  needsSql,
  failed,
  sample = false,
  condition,
  onCondition,
}: {
  rows: LeaderRow[];
  standing: ProofStanding | null;
  username: string | null;
  needsSql: boolean;
  failed: boolean;
  sample?: boolean;
  condition: Condition;
  onCondition: (next: Condition) => void;
}) {
  const ranked = rankForCondition(withYou(rows, standing, username), condition);
  const mine = username ? ranked.find((row) => row.username === username) : null;
  const rank = standing?.rank ?? mine?.rank ?? null;
  const total = Math.max(ranked.length, standing?.total ?? 0);
  const points = mine?.score ?? standing?.score ?? 0;
  const shown = visibleRows(ranked, username);
  const optedOut = standing?.leaderboardOptOut === true;

  return (
    <aside className="home-leader" aria-label="Leaderboard">
      <h2 className="home-leader-head">
        <TrophyIcon />
        {sample ? "Example leaderboard" : "Leaderboard"}
      </h2>
      <ConditionToggle condition={condition} onChange={onCondition} />
      {needsSql ? (
        <p className="home-leader-status">{MEMBER_UNAVAILABLE}</p>
      ) : failed ? (
        <p className="home-leader-status">The leaderboard could not load. Refresh to try again.</p>
      ) : optedOut ? (
        <p className="home-leader-status">You opted out of the public board. Your name stays off this list.</p>
      ) : (
        <div className="home-leader-rank">
          <div>
            <p className="home-leader-label">Your rank</p>
            <p className="home-leader-place-line">
              {rank !== null && total > 0 ? (
                <>
                  #{rank}
                  <span className="home-leader-of"> of {total}</span>
                </>
              ) : (
                "—"
              )}
            </p>
          </div>
          <p className="home-leader-points">
            {points} {points === 1 ? "point" : "points"}
          </p>
        </div>
      )}
      {shown.length === 0 && !needsSql && !failed ? (
        <p className="home-leader-status">
          {sample ? "Sample ranks show up here." : "Ranks show up here as people share proof."}
        </p>
      ) : shown.length > 0 && !needsSql ? (
        <ol className="home-leader-list">
          {shown.map((row) => {
            const isYou = Boolean(username) && row.username === username;

            return (
              <li key={`${row.username}-${row.rank}`} className={isYou ? "is-you" : undefined}>
                <span className="home-leader-spot">{row.rank}</span>
                <span className="home-leader-name">
                  {row.username}
                  {isYou ? " (you)" : ""}
                </span>
                <span className="home-leader-score">{row.score} pts</span>
              </li>
            );
          })}
        </ol>
      ) : null}
    </aside>
  );
}

function withYou(rows: LeaderRow[], standing: ProofStanding | null, username: string | null): LeaderRow[] {
  if (rows.length > 0 || !standing || !username || standing.leaderboardOptOut) {
    return rows;
  }

  if (standing.rank === null || standing.score <= 0) {
    return rows;
  }

  return [
    {
      rank: standing.rank,
      username,
      score: standing.score,
      completion: 0,
      challenges: 0,
      extraDays: 0,
      completed: standing.completed,
      bp: standing.bp130 ? "130" : standing.bp140 ? "140" : "none",
      ldl: standing.ldl55 ? "55" : standing.ldl70 ? "70" : standing.ldl100 ? "100" : "none",
      tg150: standing.tg150,
      apob100: standing.apob100,
      apob80: standing.apob80,
      apob65: standing.apob65,
    },
  ];
}

function rankForCondition(rows: LeaderRow[], condition: Condition): LeaderRow[] {
  const sorted = [...rows].sort((a, b) => {
    const badge =
      condition === "blood_pressure"
        ? badgeValue(b.bp, "bp") - badgeValue(a.bp, "bp")
        : badgeValue(b.ldl, "ldl") - badgeValue(a.ldl, "ldl");

    if (badge !== 0) {
      return badge;
    }

    if (b.score !== a.score) {
      return b.score - a.score;
    }

    return a.username.localeCompare(b.username);
  });

  return sorted.map((row, index) => ({ ...row, rank: index + 1 }));
}

function badgeValue(value: string, kind: "bp" | "ldl") {
  if (kind === "bp") {
    if (value === "130") {
      return 2;
    }

    if (value === "140") {
      return 1;
    }

    return 0;
  }

  if (value === "55") {
    return 3;
  }

  if (value === "70") {
    return 2;
  }

  if (value === "100") {
    return 1;
  }

  return 0;
}

function visibleRows(rows: LeaderRow[], username: string | null) {
  const top = rows.slice(0, PREVIEW);

  if (!username || top.some((row) => row.username === username)) {
    return top;
  }

  const mine = rows.find((row) => row.username === username);
  return mine ? [...top, mine] : top;
}

function TrophyIcon() {
  return (
    <svg className="home-leader-trophy" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M7 3h10v2h3v2.5A3.5 3.5 0 0 1 16.5 11h-.7A5 5 0 0 1 13 13.9V16h3v2H8v-2h3v-2.1A5 5 0 0 1 8.2 11h-.7A3.5 3.5 0 0 1 4 7.5V5h3V3zm2 2v1H6v1.5A1.5 1.5 0 0 0 7.5 9H9V5zm6 0v4h1.5A1.5 1.5 0 0 0 18 7.5V6h-3z"
      />
    </svg>
  );
}
