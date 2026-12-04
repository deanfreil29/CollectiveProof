import type { ReactNode } from "react";

import { MAX_SKIPS } from "@/lib/missions/marks";
import { challengeDays } from "@/lib/missions/progress";

const RETEST_COPY = "6-week mark. Consider repeat lipid panel";

export function DayGrid({
  startedAt,
  duration,
  logDates = [],
  skipDates = [],
  alsoDone = [],
  retestDay = null,
  title,
  startFormId,
  actions,
}: {
  startedAt?: string;
  duration: number;
  logDates?: string[];
  skipDates?: string[];
  alsoDone?: string[];
  retestDay?: number | null;
  title: string;
  startFormId?: string;
  actions?: ReactNode;
}) {
  const days = startedAt
    ? challengeDays(startedAt, duration, logDates, new Date(), alsoDone, skipDates).map((day) => ({ ...day, start: false }))
    : previewDays(duration, Boolean(startFormId));
  const done = days.filter((day) => day.logged).length;
  const current = days.find((day) => day.today)?.day ?? days.filter((day) => !day.future && !day.start).length;
  const percent = Math.round((Math.min(current, duration) / duration) * 100);
  const streak = startedAt ? streakCount(days) : 0;

  return (
    <section className="protocol-card day-board" aria-label="Days done">
      <div className="day-board-head">
        <h2>
          <span className="day-board-icon">
            <CalendarIcon />
          </span>
          {title}
        </h2>
        <div className="day-board-meta">
          <p>
            {startedAt ? `Day ${current} of ${duration} · ${percent}% Complete` : `Not started · ${duration} days`}
          </p>
          {streak > 0 ? (
            <span className="streak-pill">
              <StreakIcon /> {streak}-day streak
            </span>
          ) : null}
          {startedAt ? (
            <span className="skip-pill">
              {skipDates.length} of {MAX_SKIPS} skips
            </span>
          ) : null}
        </div>
      </div>
      <p className="sr-only">
        {done} of {duration} days done
      </p>
      <ol className="day-grid">
        {days.map((day) => {
          const retest = retestDay === day.day;
          const missed = !day.logged && !day.skipped && !day.future && !day.today && !day.start;

          return (
            <li
              key={day.key}
              className={[
                "day-slot",
                day.start ? "is-start" : "",
                retest ? "has-retest" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div
                className={[
                  "day-pill",
                  day.logged && !day.today ? "on" : "",
                  day.future ? "future" : "",
                  day.today && !day.skipped ? "today" : "",
                  day.start ? "start" : "",
                  day.skipped ? "skipped" : "",
                  missed ? "missed" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {day.start && startFormId ? (
                  <button type="submit" form={startFormId} className="day-start">
                    <span className="day-pill-mark">{String(day.day).padStart(2, "0")}</span>
                    <span className="day-start-label">Start Challenge</span>
                  </button>
                ) : null}
                {day.start && startFormId ? null : (
                  <>
                    <span className="sr-only">
                      Day {day.day}
                      {day.logged ? ", done" : day.skipped ? ", skipped" : day.future ? ", later" : day.today ? ", today" : ", missed"}
                    </span>
                    <span aria-hidden="true" className="day-pill-face">
                      {day.skipped ? (
                        <span>Skipped</span>
                      ) : missed ? (
                        <span>Missed</span>
                      ) : (
                        <>
                          <span className="day-pill-mark">
                            {day.logged ? <CheckMark /> : null}
                            {String(day.day).padStart(2, "0")}
                          </span>
                          {day.today ? <small>Today</small> : null}
                        </>
                      )}
                    </span>
                  </>
                )}
              </div>
              {retest ? (
                <span className="day-retest-nudge" title={RETEST_COPY}>
                  <span className="day-retest-nudge-mark" aria-hidden="true" />
                  <span className="day-retest-nudge-copy">{RETEST_COPY}</span>
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      {actions ? <div className="day-board-actions">{actions}</div> : null}
    </section>
  );
}

function previewDays(duration: number, canStart: boolean) {
  const count = Math.max(1, duration);

  return Array.from({ length: count }, (_, index) => ({
    day: index + 1,
    key: `preview-${index + 1}`,
    logged: false,
    skipped: false,
    future: index > 0 || !canStart,
    today: false,
    start: index === 0 && canStart,
  }));
}

function streakCount(days: { logged: boolean; skipped?: boolean; today: boolean; future: boolean }[]) {
  let index = days.findIndex((day) => day.today);

  if (index < 0) {
    index = days.reduce((last, day, current) => (day.future ? last : current), -1);
  }

  if (index >= 0 && !days[index].logged) {
    index -= 1;
  }

  let count = 0;

  while (index >= 0 && days[index].logged) {
    count += 1;
    index -= 1;
  }

  return count;
}

function CheckMark() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.2 8.3 6.3 11.2 12.8 4.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StreakIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.5c.4 2.2-.2 3.4-1.4 4.6 1.6-.2 2.6.6 3 2.2.8-1 .8-2.2.6-3.4 1.8 1.4 2.4 3.6 2.2 5.6-.4 2.6-2.6 4.2-5.2 4.2S2.6 12.7 2.4 10.2C2.2 8 3.4 5.8 6 4.2 5.6 5.2 5.8 6 6.4 6.6 6 4.8 6.6 3.2 8 1.5Z" fill="currentColor" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 3.5v3M16 3.5v3M4 10h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
