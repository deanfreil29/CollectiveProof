"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";

import {
  formatMilestoneDate,
  milestoneNeedsEventDate,
  milestoneProgress,
  nextMilestoneStep,
  type MilestonePlan,
  type MilestoneStep,
} from "@/lib/missions/milestones";
import { calendarDay, localToday } from "@/lib/missions/progress";

export function MilestoneBoard({
  plan,
  completedKeys = [],
  completions,
  startedAt,
  startFormId,
  planSlot,
  actions,
  enrollmentId,
  active = false,
}: {
  plan: MilestonePlan;
  completedKeys?: string[];
  completions?: Record<string, string>;
  startedAt?: string;
  startFormId?: string;
  planSlot?: ReactNode;
  actions?: ReactNode;
  enrollmentId?: string;
  active?: boolean;
}) {
  const router = useRouter();
  const pendingRef = useRef(false);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<Record<string, string> | null>(null);
  const [eventDate, setEventDate] = useState(localToday);
  const [message, setMessage] = useState("");
  const saved = snapshot ?? completions ?? Object.fromEntries(completedKeys.filter(Boolean).map((key) => [key, ""]));
  const doneKeys = Object.keys(saved).filter((key) => typeof saved[key] === "string" && saved[key]);
  const progress = milestoneProgress(plan, doneKeys);
  const next = nextMilestoneStep(plan, doneKeys);
  const preview = !enrollmentId;
  const today = localToday();
  const startedOn = startedAt ? calendarDay(startedAt) : "";

  function remember(map: Record<string, string> | undefined, fallback: Record<string, string>) {
    setSnapshot(map ?? fallback);
  }

  async function completeStep(step: MilestoneStep) {
    if (!enrollmentId || !active || pendingRef.current || doneKeys.includes(step.key)) {
      return;
    }

    if (next && next.key !== step.key) {
      setMessage("Finish the earlier milestone first.");
      return;
    }

    const needsDate = milestoneNeedsEventDate(step);

    if (needsDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      setMessage("Pick the date of the event.");
      return;
    }

    if (needsDate && eventDate > today) {
      setMessage("Pick a date that is not in the future.");
      return;
    }

    pendingRef.current = true;
    setPendingKey(step.key);
    setMessage("");

    try {
      const response = await fetch("/api/missions/milestone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentId,
          milestoneKey: step.key,
          ...(needsDate ? { on: eventDate } : {}),
        }),
      });
      const body = (await response.json()) as {
        ok?: boolean;
        message?: string;
        milestoneCompletions?: Record<string, string>;
      };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      remember(body.milestoneCompletions, { ...saved, [step.key]: needsDate ? eventDate : new Date().toISOString() });
      router.refresh();
    } finally {
      pendingRef.current = false;
      setPendingKey(null);
    }
  }

  async function undoStep(step: MilestoneStep) {
    if (!enrollmentId || !active || pendingRef.current || !doneKeys.includes(step.key)) {
      return;
    }

    pendingRef.current = true;
    setPendingKey(step.key);
    setMessage("");

    try {
      const response = await fetch("/api/missions/milestone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, undo: true, milestoneKeys: [step.key] }),
      });
      const body = (await response.json()) as {
        ok?: boolean;
        message?: string;
        milestoneCompletions?: Record<string, string>;
      };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      const nextMap = { ...saved };
      delete nextMap[step.key];
      remember(body.milestoneCompletions, nextMap);
      router.refresh();
    } finally {
      pendingRef.current = false;
      setPendingKey(null);
    }
  }

  return (
    <section className="protocol-card day-board milestone-board" aria-label="Milestones">
      <div className="day-board-head">
        <h2>
          <span className="day-board-icon">
            <FlagIcon />
          </span>
          {plan.title}
        </h2>
        <div className="day-board-meta">
          <p>
            {preview
              ? `Not started · ${plan.steps.length} milestones`
              : `${progress.done} of ${progress.total} milestones · ${progress.percent}% Complete`}
          </p>
        </div>
      </div>

      {preview && startFormId ? (
        <button type="submit" form={startFormId} className="btn-primary milestone-start">
          Start Challenge
        </button>
      ) : null}

      <ol className="milestone-list">
        {plan.steps.map((step, index) => {
          const done = doneKeys.includes(step.key);
          const current = Boolean(next && next.key === step.key);
          const locked = !done && !current && !preview;
          const askDate = Boolean(active && enrollmentId && current && milestoneNeedsEventDate(step));
          const loggedOn = done ? formatMilestoneDate(saved[step.key]) : null;
          const latestDone = [...plan.steps].reverse().find((item) => doneKeys.includes(item.key));
          const canUndo = done && latestDone?.key === step.key;

          return (
            <li
              key={step.key}
              className={["milestone-item", done ? "is-done" : "", current ? "is-current" : "", locked ? "is-locked" : ""]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="milestone-index" aria-hidden="true">
                {done ? <CheckMark /> : String(index + 1).padStart(2, "0")}
              </div>
              <div className="milestone-copy">
                <p className="milestone-title">{step.title}</p>
                {loggedOn ? <p className="milestone-when">{loggedOn}</p> : null}
                {!done && step.detail ? <p className="milestone-detail">{step.detail}</p> : null}
                {askDate ? (
                  <label className="milestone-date">
                    Event date
                    <input
                      className="field"
                      type="date"
                      value={eventDate}
                      min={startedOn || undefined}
                      max={today}
                      required
                      onChange={(event) => setEventDate(event.target.value)}
                    />
                  </label>
                ) : null}
              </div>
              {active && enrollmentId ? (
                canUndo ? (
                  <button
                    type="button"
                    className="btn-secondary milestone-cta"
                    onClick={() => void undoStep(step)}
                    disabled={pendingKey !== null}
                  >
                    {pendingKey === step.key ? "Undoing…" : "Undo"}
                  </button>
                ) : done ? (
                  <span className="milestone-cta-label">{step.doneLabel}</span>
                ) : (
                  <button
                    type="button"
                    className="btn-primary milestone-cta"
                    onClick={() => void completeStep(step)}
                    disabled={locked || pendingKey !== null}
                  >
                    {pendingKey === step.key ? "Saving…" : step.ctaLabel}
                  </button>
                )
              ) : (
                <span className="milestone-cta-label">{done ? step.doneLabel : step.ctaLabel}</span>
              )}
            </li>
          );
        })}
      </ol>

      {message ? <p className="form-error">{message}</p> : null}
      {planSlot}
      {actions ? <div className="day-board-actions">{actions}</div> : null}
    </section>
  );
}

function CheckMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.2 8.3 6.3 11.2 12.8 4.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FlagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 21V4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M6 5h9.5l-1.4 3.2 1.4 3.3H6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
