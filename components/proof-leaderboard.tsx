"use client";

import type { ReactNode } from "react";

import type { BadgeState } from "@/components/standing-badges";
import { sharedRankPoints } from "@/lib/reviews/standing";
import type { LeaderRow, ProofStanding } from "@/lib/reviews/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

type Condition = "blood_pressure" | "cholesterol";

const emptyBadges: BadgeState = {
  bp140: false,
  bp130: false,
  ldl100: false,
  ldl70: false,
  ldl55: false,
  tg150: false,
  apob100: false,
  apob80: false,
  apob65: false,
  completed: 0,
};

export function ProofLeaderboard({
  rows,
  standing,
  username,
  needsSql,
  sample = false,
  sharedDays = 0,
}: {
  rows: LeaderRow[];
  standing: ProofStanding | null;
  username: string | null;
  needsSql: boolean;
  failed?: boolean;
  sample?: boolean;
  sharedDays?: number;
}) {
  const board = withYou(rows, standing, username, sample ? 0 : sharedDays);
  const bp = personalPlace(board, username, "blood_pressure", standing);
  const cholesterol = personalPlace(board, username, "cholesterol", standing);
  const points = Math.max(standing?.score ?? 0, sample ? 0 : sharedRankPoints(sharedDays));
  const completed = standing?.completed ?? 0;
  const badges: BadgeState = standing
    ? {
        bp140: standing.bp140,
        bp130: standing.bp130,
        ldl100: standing.ldl100,
        ldl70: standing.ldl70,
        ldl55: standing.ldl55,
        tg150: standing.tg150,
        apob100: standing.apob100,
        apob80: standing.apob80,
        apob65: standing.apob65,
        completed: standing.completed,
      }
    : emptyBadges;
  const earned = milestoneCount(badges);

  return (
    <aside className="home-leader" aria-label="Leaderboard">
      <h2 className="home-leader-head">
        <span className="home-leader-trophy-wrap">
          <TrophyIcon />
        </span>
        {sample ? "Sample leaderboard" : "Leaderboard"}
      </h2>
      {needsSql ? (
        <p className="home-leader-status">{MEMBER_UNAVAILABLE}</p>
      ) : (
        <>
          <div className="home-leader-ranks">
            <PlaceStat label="Blood pressure" place={bp} icon={<HeartPulseIcon />} />
            <PlaceStat label="Cholesterol" place={cholesterol} icon={<DropIcon />} />
          </div>
          <div className="home-leader-facts">
            <p className="home-leader-fact">
              <strong>{points}</strong> {points === 1 ? "point" : "points"}
            </p>
            <p className="home-leader-fact">
              <CheckIcon />
              <span>
                <strong>{completed}</strong> {completed === 1 ? "challenge completed" : "challenges completed"}
              </span>
            </p>
          </div>
          <HealthMilestones badges={badges} earned={earned} />
        </>
      )}
    </aside>
  );
}

function PlaceStat({
  label,
  place,
  icon,
}: {
  label: string;
  place: { rank: number; total: number } | null;
  icon: ReactNode;
}) {
  return (
    <div className="home-leader-place">
      <p className="home-leader-label">
        {icon}
        {label}
      </p>
      <p className="home-leader-place-line">
        {place ? (
          <>
            #{place.rank}
            <span className="home-leader-of"> of {place.total}</span>
          </>
        ) : (
          "—"
        )}
      </p>
    </div>
  );
}

function HealthMilestones({ badges, earned }: { badges: BadgeState; earned: number }) {
  const groups = [
    {
      key: "bp",
      label: "BP",
      items: [
        { key: "bp140", earned: badges.bp140, label: "< 140/90" },
        { key: "bp130", earned: badges.bp130, label: "< 130/80" },
      ],
    },
    {
      key: "ldl",
      label: "LDL",
      items: [
        { key: "ldl100", earned: badges.ldl100, label: "< 100" },
        { key: "ldl70", earned: badges.ldl70, label: "< 70" },
        { key: "ldl55", earned: badges.ldl55, label: "< 55" },
      ],
    },
    {
      key: "tg",
      label: "TG",
      items: [{ key: "tg150", earned: badges.tg150, label: "< 150" }],
    },
    {
      key: "apob",
      label: "ApoB",
      items: [
        { key: "apob100", earned: badges.apob100, label: "< 100" },
        { key: "apob80", earned: badges.apob80, label: "< 80" },
        { key: "apob65", earned: badges.apob65, label: "< 65" },
      ],
    },
  ];

  return (
    <div className="home-leader-miles">
      <div className="home-leader-miles-head">
        <h3>Health milestones</h3>
        <p>
          {earned} of 9
        </p>
      </div>
      <ul className="home-leader-miles-list" aria-label="Health milestones">
        {groups.map((group) => (
          <li key={group.key}>
            <span className="home-leader-miles-label">{group.label}</span>
            <ul>
              {group.items.map((item) => (
                <li key={item.key} className={item.earned ? "is-earned" : undefined}>
                  <span className="sr-only">{item.earned ? "Achieved. " : "Not achieved. "}</span>
                  {item.label}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

function milestoneCount(badges: BadgeState) {
  return [
    badges.bp140,
    badges.bp130,
    badges.ldl100,
    badges.ldl70,
    badges.ldl55,
    badges.tg150,
    badges.apob100,
    badges.apob80,
    badges.apob65,
  ].filter(Boolean).length;
}

function personalPlace(
  rows: LeaderRow[],
  username: string | null,
  condition: Condition,
  standing: ProofStanding | null,
): { rank: number; total: number } | null {
  if (!username) {
    return null;
  }

  const ranked = rankForCondition(rows, condition);
  const mine = ranked.find((row) => row.username === username);

  if (!mine) {
    return null;
  }

  const total =
    standing?.rank !== null && standing?.total
      ? Math.max(ranked.length, standing.total)
      : ranked.length;

  if (total < 1) {
    return null;
  }

  return { rank: mine.rank, total };
}

function withYou(
  rows: LeaderRow[],
  standing: ProofStanding | null,
  username: string | null,
  sharedDays = 0,
): LeaderRow[] {
  if (!username) {
    return rows;
  }

  if (rows.some((row) => row.username === username)) {
    return rows;
  }

  const score = Math.max(standing?.score ?? 0, sharedRankPoints(sharedDays));

  if (score <= 0) {
    return rows;
  }

  return [
    ...rows,
    {
      rank: standing?.rank ?? rows.length + 1,
      username,
      score,
      completion: 0,
      challenges: 0,
      extraDays: 0,
      completed: standing?.completed ?? 0,
      bp: standing?.bp130 ? "130" : standing?.bp140 ? "140" : "none",
      ldl: standing?.ldl55 ? "55" : standing?.ldl70 ? "70" : standing?.ldl100 ? "100" : "none",
      tg150: standing?.tg150 ?? false,
      apob100: standing?.apob100 ?? false,
      apob80: standing?.apob80 ?? false,
      apob65: standing?.apob65 ?? false,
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

function HeartPulseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        d="M12 20s-6.5-4.2-9-8.2C1.4 9.4 2.2 6 5.2 5.2 7 4.7 8.8 5.4 12 8c3.2-2.6 5-3.3 6.8-2.8 3 .8 3.8 4.2 2.2 6.6C18.5 15.8 12 20 12 20z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.2 12h2.1l1.1-2.2 1.6 4.2 1.1-2h1.7"
      />
    </svg>
  );
}

function DropIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        d="M12 3.5c3.4 4.2 6.2 7.5 6.2 10.4A6.2 6.2 0 0 1 12 20.1a6.2 6.2 0 0 1-6.2-6.2C5.8 11 8.6 7.7 12 3.5z"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="m8.4 12.2 2.4 2.4 4.8-5" />
    </svg>
  );
}
