"use client";

export function TodayLabel() {
  const now = new Date();
  const weekday = now.toLocaleDateString("en-US", { weekday: "short" });
  const month = now.toLocaleDateString("en-US", { month: "short" });

  return (
    <p className="text-muted-strong">
      {weekday} · {month} {now.getDate()}
    </p>
  );
}
