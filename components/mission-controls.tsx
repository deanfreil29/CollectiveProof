"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";

import { localToday, nextCheckInWeek } from "@/lib/missions/progress";

export function StartMission({
  missionId,
  nextHref,
  hero = false,
  formId,
  formOnly = false,
}: {
  missionId: string;
  nextHref?: string;
  hero?: boolean;
  formId?: string;
  formOnly?: boolean;
}) {
  const router = useRouter();
  const pendingRef = useRef(false);
  const [share, setShare] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function start(event?: FormEvent) {
    event?.preventDefault();

    if (pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/missions/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionId, share }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      if (nextHref) {
        router.push(nextHref);
      } else {
        router.refresh();
      }
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  if (formOnly) {
    return (
      <>
        <form id={formId} className="sr-only" onSubmit={(event) => void start(event)} aria-label="Start challenge">
          <button type="submit" disabled={pending}>
            {pending ? "Starting…" : "Start challenge"}
          </button>
        </form>
        {message ? <p className="form-error">{message}</p> : null}
      </>
    );
  }

  const startButton = (
    <button
      type={formId ? "submit" : "button"}
      className={hero ? "btn-primary protocol-submit" : "btn-primary"}
      onClick={formId ? undefined : () => void start()}
      disabled={pending}
    >
      {pending ? "Starting…" : hero ? "Start Challenge" : "Start challenge"}
    </button>
  );

  if (hero) {
    return (
      <form id={formId} className="protocol-finish" onSubmit={(event) => void start(event)}>
        <div className="start-note">
          <button type="button" className="choice" aria-pressed={share} onClick={() => setShare((value) => !value)}>
            Share my results anonymously
          </button>
          <p className="stat-note">Only pooled averages are ever public. This starts off.</p>
          {message ? <p className="form-error">{message}</p> : null}
        </div>
        <div className="protocol-actions">{startButton}</div>
      </form>
    );
  }

  return (
    <div className="stack">
      <button type="button" className="choice" aria-pressed={share} onClick={() => setShare((value) => !value)}>
        Share my results anonymously
      </button>
      <p className="stat-note">Only pooled averages are ever public. This starts off.</p>
      {message ? <p className="form-error">{message}</p> : null}
      {startButton}
      <Link className="btn-secondary" href="/missions?view=find">
        Stack with another challenge
      </Link>
    </div>
  );
}

export function DoneButton({
  enrollmentId,
  done,
  idle = "Mark Complete",
  doneLabel = "Complete",
  doneHref,
}: {
  enrollmentId: string;
  done: boolean;
  idle?: string;
  doneLabel?: string;
  doneHref?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function mark() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/missions/done", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, today: localToday() }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      router.refresh();
    } finally {
      setPending(false);
    }
  }

  if (done && doneHref) {
    return (
      <Link className="btn-quiet" href={doneHref}>
        {doneLabel}
      </Link>
    );
  }

  return (
    <div className="stack">
      <button type="button" className={done ? "btn-quiet" : "btn-primary btn-check"} onClick={mark} disabled={pending || done}>
        {done ? null : <CheckIcon />}
        {done ? doneLabel : pending ? "Saving…" : idle}
      </button>
      {message ? <p className="form-error">{message}</p> : null}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.2 8.3 6.3 11.2 12.8 4.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckInForm({
  enrollmentId,
  startedAt,
  weeks,
}: {
  enrollmentId: string;
  startedAt: string;
  weeks: number[];
}) {
  const week = nextCheckInWeek(startedAt, weeks);
  const router = useRouter();
  const [difficulty, setDifficulty] = useState(0);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  if (!week) {
    return null;
  }

  async function save() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/missions/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentId,
          today: localToday(),
          week,
          difficulty,
          readings: [],
        }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card stack">
      <h2>Week {week} check-in</h2>
      <p>How hard was this week? Log this week’s numbers in the form below.</p>
      <div className="pill-row" role="group" aria-label="How hard was this week?">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" className="pill" aria-pressed={difficulty === value} onClick={() => setDifficulty(value)}>
            {value}
          </button>
        ))}
      </div>
      <p className="stat-note">1 is very hard. 5 is very easy.</p>
      {message ? <p className="form-error">{message}</p> : null}
      <button type="button" className="btn-primary" onClick={save} disabled={pending || difficulty < 1}>
        {pending ? "Saving…" : "Save check-in"}
      </button>
    </section>
  );
}

export function ReminderForm({ initial }: { initial: string | null }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [time, setTime] = useState(initial ?? "");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function save(next: string) {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ time: next }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string; emailReady?: boolean };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setTime(next);

      if (!next) {
        setMessage("Reminder turned off.");
        return;
      }

      const notify = await requestHomeAlert(next);
      if (body.emailReady) {
        setMessage(
          notify
            ? "Time saved. Email reminders will send at this hour, and this device can show a home-screen alert when the app is open."
            : "Time saved. Email reminders will send at this hour. Allow notifications to also see an on-device alert.",
        );
      } else {
        setMessage(
          notify
            ? "Time saved on this device. Email still needs RESEND_API_KEY and REMINDER_FROM_EMAIL before messages leave the Mac."
            : "Time saved. Email needs RESEND_API_KEY + REMINDER_FROM_EMAIL. You can still allow browser notifications for an on-device alert.",
        );
      }
    } finally {
      setPending(false);
    }
  }

  function show() {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>(".history-close")?.focus();
  }

  return (
    <>
      <button type="button" className="reminder-launch" onClick={show}>
        <BellIcon />
        <span>{time ? `Set Reminder · ${formatReminder(time)}` : "Set Reminder"}</span>
      </button>
      <dialog
        ref={dialogRef}
        className="reminder-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close();
          }
        }}
      >
        <div className="history-head">
          <h2 id={titleId}>Reminder</h2>
          <button type="button" className="history-close" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
        </div>
        <div className="stack">
          <label>
            Time
            <input className="field" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
          </label>
          {message ? <p className="stat-note">{message}</p> : null}
          <div className="split-actions">
            <button type="button" className="btn-primary" disabled={pending || !time} onClick={() => save(time)}>
              {pending ? "Saving…" : "Save time"}
            </button>
            <button type="button" className="btn-secondary" disabled={pending} onClick={() => save("")}>
              Turn off
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

async function requestHomeAlert(time: string) {
  if (typeof window === "undefined" || typeof Notification === "undefined") {
    return false;
  }

  try {
    const permission =
      Notification.permission === "granted"
        ? "granted"
        : Notification.permission === "denied"
          ? "denied"
          : await Notification.requestPermission();

    if (permission !== "granted") {
      return false;
    }

    const registration = await navigator.serviceWorker?.getRegistration();
    const body = `Done today? Reminder set for ${formatReminder(time)}.`;

    if (registration?.showNotification) {
      await registration.showNotification("Collective Proof", {
        body,
        tag: "cp-reminder",
        icon: "/icons/icon-192.png",
      });
    } else {
      new Notification("Collective Proof", { body, tag: "cp-reminder" });
    }

    return true;
  } catch {
    return false;
  }
}

function BellIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 16h12l-1.2-2.2V10a4.8 4.8 0 0 0-9.6 0v3.8L6 16Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 16a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function formatReminder(value: string) {
  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);

  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return value;
  }

  const suffix = hour >= 12 ? "PM" : "AM";
  const shown = hour % 12 || 12;
  return `${shown}:${String(minute).padStart(2, "0")} ${suffix}`;
}
