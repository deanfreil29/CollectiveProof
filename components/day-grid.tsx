"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { MAX_SKIPS, skipsLeft } from "@/lib/missions/marks";
import { MARK_PAST_DAY_SQL_MESSAGE, UNDO_SKIP_SQL_MESSAGE } from "@/lib/missions/types";
import { challengeDays } from "@/lib/missions/progress";

export function DayGrid({
  startedAt,
  duration,
  logDates = [],
  skipDates = [],
  alsoDone = [],
  title,
  startFormId,
  plan,
  actions,
  enrollmentId,
  active = false,
}: {
  startedAt?: string;
  duration: number;
  logDates?: string[];
  skipDates?: string[];
  alsoDone?: string[];
  title: string;
  startFormId?: string;
  plan?: ReactNode;
  actions?: ReactNode;
  enrollmentId?: string;
  active?: boolean;
}) {
  const router = useRouter();
  const pendingRef = useRef(false);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [localDone, setLocalDone] = useState<string[]>([]);
  const [localUndone, setLocalUndone] = useState<string[]>([]);
  const [localSkipped, setLocalSkipped] = useState<string[]>([]);
  const [localUnskipped, setLocalUnskipped] = useState<string[]>([]);
  const [menuKey, setMenuKey] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const effectiveLogs = Array.from(
    new Set([...logDates, ...alsoDone, ...localDone].filter((date) => !localUndone.includes(date))),
  );
  const effectiveSkips = Array.from(
    new Set([...skipDates, ...localSkipped].filter((date) => !localUnskipped.includes(date))),
  );
  const left = skipsLeft(effectiveSkips.length);
  const days = startedAt
    ? challengeDays(startedAt, duration, effectiveLogs, new Date(), [], effectiveSkips).map((day) => ({
        ...day,
        start: false,
      }))
    : previewDays(duration, Boolean(startFormId));
  const done = days.filter((day) => day.logged).length;
  const current = days.find((day) => day.today)?.day ?? days.filter((day) => !day.future && !day.start).length;
  const percent = Math.round((Math.min(current, duration) / duration) * 100);
  const streak = startedAt ? streakCount(days) : 0;

  async function toggleDay(dayKey: string) {
    if (!enrollmentId || !active || pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setPendingKey(dayKey);
    setMenuKey(null);
    setToggleError("");

    try {
      const response = await fetch("/api/missions/done", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, today: dayKey }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string; done?: boolean };

      if (!response.ok || !body.ok) {
        setToggleError(
          body.message === "That date does not look right." && process.env.NEXT_PUBLIC_APP_ENV !== "live"
            ? MARK_PAST_DAY_SQL_MESSAGE
            : body.message || "Something went wrong. Try again.",
        );
        return;
      }

      const nowDone = body.done !== false;

      if (nowDone) {
        setLocalDone((currentDone) => Array.from(new Set([...currentDone, dayKey])));
        setLocalUndone((currentUndone) => currentUndone.filter((date) => date !== dayKey));
      } else {
        setLocalUndone((currentUndone) => Array.from(new Set([...currentUndone, dayKey])));
        setLocalDone((currentDone) => currentDone.filter((date) => date !== dayKey));
      }

      router.refresh();
    } finally {
      pendingRef.current = false;
      setPendingKey(null);
    }
  }

  async function toggleSkip(dayKey: string) {
    if (!enrollmentId || !active || pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setPendingKey(dayKey);
    setMenuKey(null);
    setToggleError("");

    try {
      const response = await fetch("/api/missions/skip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, today: dayKey }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string; skipped?: boolean };

      if (!response.ok || !body.ok) {
        setToggleError(
          body.message === "That date does not look right." && process.env.NEXT_PUBLIC_APP_ENV !== "live"
            ? UNDO_SKIP_SQL_MESSAGE
            : body.message || "Something went wrong. Try again.",
        );
        return;
      }

      if (body.skipped) {
        setLocalSkipped((current) => Array.from(new Set([...current, dayKey])));
        setLocalUnskipped((current) => current.filter((date) => date !== dayKey));
      } else {
        setLocalUnskipped((current) => Array.from(new Set([...current, dayKey])));
        setLocalSkipped((current) => current.filter((date) => date !== dayKey));
      }

      router.refresh();
    } finally {
      pendingRef.current = false;
      setPendingKey(null);
    }
  }

  function onDayClick(day: { key: string; logged: boolean; skipped: boolean }) {
    if (day.skipped) {
      void toggleSkip(day.key);
      return;
    }

    if (day.logged) {
      void toggleDay(day.key);
      return;
    }

    setMenuKey((current) => (current === day.key ? null : day.key));
  }

  useEffect(() => {
    if (!menuKey) {
      return;
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest(".day-slot.is-menu")) {
        return;
      }
      setMenuKey(null);
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuKey(null);
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuKey]);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menuKey || !menu) {
      return;
    }

    menu.classList.remove("is-end");
    const board = menu.closest(".day-board")?.getBoundingClientRect();
    const maxRight = (board?.right ?? window.innerWidth) - 12;
    if (menu.getBoundingClientRect().right > maxRight) {
      menu.classList.add("is-end");
    }
  }, [menuKey]);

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
              {effectiveSkips.length} of {MAX_SKIPS} skips
            </span>
          ) : null}
        </div>
      </div>
      <p className="sr-only">
        {done} of {duration} days done
      </p>
      <ol className="day-grid">
        {days.map((day) => {
          const missed = !day.logged && !day.skipped && !day.future && !day.today && !day.start;
          const canToggle = Boolean(active && enrollmentId && !day.start && !day.future);
          const menuOpen = menuKey === day.key;

          return (
            <li
              key={day.key}
              className={["day-slot", day.start ? "is-start" : "", menuOpen ? "is-menu" : ""].filter(Boolean).join(" ")}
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
                  day.logged && day.today ? "on today" : "",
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
                {day.start && startFormId ? null : canToggle ? (
                  <button
                    type="button"
                    className="day-toggle"
                    onClick={() => onDayClick(day)}
                    disabled={pendingKey !== null}
                    aria-haspopup={day.logged || day.skipped ? undefined : "menu"}
                    aria-expanded={day.logged || day.skipped ? undefined : menuOpen}
                    aria-pressed={day.logged || day.skipped ? day.logged : undefined}
                    aria-label={
                      day.skipped
                        ? `Day ${day.day}, skipped. Tap to undo the skip.`
                        : day.logged
                          ? `Day ${day.day}, done. Tap to unmark.`
                          : `Day ${day.day}${day.today ? ", today" : ""}. Tap for Mark Complete or Skip.`
                    }
                  >
                    <span aria-hidden="true" className="day-pill-face">
                      {day.logged ? <CheckMark /> : null}
                      <span className="day-pill-mark">{String(day.day).padStart(2, "0")}</span>
                      {day.skipped ? <small>Skip</small> : null}
                    </span>
                  </button>
                ) : (
                  <>
                    <span className="sr-only">
                      Day {day.day}
                      {day.logged ? ", done" : day.skipped ? ", skipped" : day.future ? ", later" : day.today ? ", today" : ", missed"}
                    </span>
                    <span aria-hidden="true" className="day-pill-face">
                      {day.logged ? <CheckMark /> : null}
                      <span className="day-pill-mark">{String(day.day).padStart(2, "0")}</span>
                      {day.skipped ? <small>Skip</small> : null}
                    </span>
                  </>
                )}
              </div>
              {menuOpen ? (
                <div ref={menuRef} className="day-menu" role="menu" aria-label={`Day ${day.day} actions`}>
                  <button
                    type="button"
                    role="menuitem"
                    className="day-menu-complete"
                    disabled={pendingKey !== null}
                    onClick={() => void toggleDay(day.key)}
                  >
                    Mark Complete
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="day-menu-skip"
                    disabled={pendingKey !== null || left <= 0}
                    onClick={() => void toggleSkip(day.key)}
                  >
                    {left <= 0 ? "No skips left" : "Skip"}
                  </button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {toggleError ? <p className="form-error">{toggleError}</p> : null}
      {plan}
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
