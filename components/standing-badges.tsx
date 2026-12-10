export type BadgeState = {
  bp140: boolean;
  bp130: boolean;
  ldl100: boolean;
  ldl70: boolean;
  ldl55: boolean;
  tg150: boolean;
  apob100: boolean;
  apob80: boolean;
  apob65: boolean;
  completed: number;
};

type BadgeGoal = {
  key: string;
  earned: boolean;
  label: string;
  summary?: boolean;
};

export function StandingBadges({
  badges,
  label = "Badges",
  layout = "compact",
}: {
  badges: BadgeState;
  label?: string;
  layout?: "grid" | "compact";
}) {
  const goals: BadgeGoal[] = [
    { key: "bp140", earned: badges.bp140, label: "BP < 140/90" },
    { key: "bp130", earned: badges.bp130, label: "BP < 130/80" },
    { key: "ldl100", earned: badges.ldl100, label: "LDL < 100" },
    { key: "ldl70", earned: badges.ldl70, label: "LDL < 70" },
    { key: "ldl55", earned: badges.ldl55, label: "LDL < 55" },
    { key: "tg150", earned: badges.tg150, label: "TG < 150" },
    { key: "apob100", earned: badges.apob100, label: "ApoB < 100" },
    { key: "apob80", earned: badges.apob80, label: "ApoB < 80" },
    { key: "apob65", earned: badges.apob65, label: "ApoB < 65" },
  ];

  if (layout === "grid") {
    goals.push({
      key: "completed",
      earned: badges.completed > 0,
      label: "Completed challenges",
      summary: true,
    });
  } else {
    goals.push({
      key: "completed",
      earned: badges.completed > 0,
      label: `${badges.completed} completed ${badges.completed === 1 ? "challenge" : "challenges"}`,
    });
  }

  return (
    <ul className={layout === "grid" ? "standing-badges standing-badges-grid" : "standing-badges"} aria-label={label}>
      {goals.map((goal) =>
        layout === "grid" ? (
          <li
            key={goal.key}
            className={`standing-badge${goal.summary ? " standing-badge-summary" : ""}${goal.earned ? " is-earned" : ""}`}
            aria-label={`${goal.label}. ${goal.earned ? "Achieved." : "Not achieved yet."}${
              goal.summary ? ` ${badges.completed} done.` : ""
            }`}
          >
            <span className="standing-badge-label">{goal.label}</span>
            <span className="standing-badge-state" aria-hidden="true">
              {goal.summary ? `${badges.completed} done` : goal.earned ? "Achieved" : "Not yet"}
            </span>
          </li>
        ) : (
          <li key={goal.key} className={goal.earned ? "is-earned" : undefined}>
            <span className="sr-only">{goal.earned ? "Earned. " : "Not earned. "}</span>
            {goal.label}
          </li>
        ),
      )}
    </ul>
  );
}
