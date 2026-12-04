"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { skipStatusCopy, skipsLeft } from "@/lib/missions/marks";
import { localToday } from "@/lib/missions/progress";

export function FinishMission({
  enrollmentId,
  checkedIn = false,
  skippedToday = false,
  skipsUsed = 0,
  reminder,
  checkInLabel = "Mark Complete",
  checkedInLabel = "Complete",
  dailyActions = true,
}: {
  enrollmentId: string;
  checkedIn?: boolean;
  skippedToday?: boolean;
  skipsUsed?: number;
  reminder?: ReactNode;
  checkInLabel?: string;
  checkedInLabel?: string;
  /** Habit challenges show Mark Complete / Skip. Milestone challenges hide those. */
  dailyActions?: boolean;
}) {
  const router = useRouter();
  const checkingRef = useRef(false);
  const skippingRef = useRef(false);
  const leaveFormRef = useRef<HTMLFormElement>(null);
  const [outcome, setOutcome] = useState<"ended_early" | null>(null);
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");
  const [stoppedReason, setStoppedReason] = useState("");
  const [medicationChanged, setMedicationChanged] = useState<boolean | null>(null);
  const [none, setNone] = useState(true);
  const [other, setOther] = useState("");
  const [otherStopped, setOtherStopped] = useState(false);
  const [pending, setPending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [markedOverride, setMarkedOverride] = useState<boolean | null>(null);
  const [markedSkip, setMarkedSkip] = useState(false);
  const [pendingUsed, setPendingUsed] = useState(0);
  const [skipping, setSkipping] = useState(false);
  const [message, setMessage] = useState("");
  const [checkMessage, setCheckMessage] = useState("");
  const [skipError, setSkipError] = useState("");
  const checked = markedOverride ?? checkedIn;
  const skippedNow = skippedToday || markedSkip;
  const used = Math.max(skipsUsed, pendingUsed);
  const left = skipsLeft(used);
  const skipNote = skipStatusCopy(used, skippedNow);

  useEffect(() => {
    if (!outcome) {
      return;
    }

    leaveFormRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [outcome]);

  async function checkIn() {
    if (skippedNow || checkingRef.current) {
      return;
    }

    checkingRef.current = true;
    setChecking(true);
    setCheckMessage("");

    try {
      const response = await fetch("/api/missions/done", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, today: localToday() }),
      });
      const body = (await response.json()) as {
        ok?: boolean;
        message?: string;
        checkedInToday?: number;
        done?: boolean;
      };

      if (!response.ok || !body.ok) {
        setCheckMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      const nowDone = body.done !== false;
      setMarkedOverride(nowDone);

      if (!nowDone) {
        setCheckMessage("Marked incomplete for today.");
      } else if (typeof body.checkedInToday === "number" && body.checkedInToday > 1) {
        setCheckMessage(`You’re one of ${body.checkedInToday} who checked in today.`);
      } else if (typeof body.checkedInToday === "number" && body.checkedInToday === 1) {
        setCheckMessage("You’re the first to check in today.");
      } else {
        setCheckMessage("Checked in for today.");
      }
      router.refresh();
    } finally {
      checkingRef.current = false;
      setChecking(false);
    }
  }

  async function skipDay() {
    if (skippedNow || checked || left <= 0 || skippingRef.current) {
      return;
    }

    skippingRef.current = true;
    setSkipping(true);
    setSkipError("");

    try {
      const response = await fetch("/api/missions/skip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, today: localToday() }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string; skipsUsed?: number; skipsLeft?: number };

      if (!response.ok || !body.ok) {
        setSkipError(body.message || "Something went wrong. Try again.");
        return;
      }

      setMarkedSkip(true);
      if (typeof body.skipsUsed === "number") {
        setPendingUsed(body.skipsUsed);
      } else {
        setPendingUsed(used + 1);
      }
      router.refresh();
    } finally {
      skippingRef.current = false;
      setSkipping(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (!outcome) {
      return;
    }

    const effects = none || !other.trim()
      ? [{ effect: "None", stopped: false }]
      : [{ effect: other.trim(), stopped: otherStopped }];

    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/missions/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentId,
          outcome,
          stars,
          review,
          stoppedReason,
          medicationChanged,
          effects,
        }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string; held?: boolean; holdFailed?: boolean };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      if (body.held) {
        router.push("/missions?left=1&held=1");
        router.refresh();
        return;
      }

      if (body.holdFailed) {
        router.push("/missions?left=1&held=0");
        router.refresh();
        return;
      }

      router.push("/missions?left=1");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="protocol-finish">
      <div className="protocol-actions">
        {reminder}
        {dailyActions ? (
          <>
            <button
              type="button"
              className="btn-primary protocol-submit"
              onClick={() => void checkIn()}
              disabled={checking || skippedNow}
              aria-pressed={checked}
            >
              <CheckIcon />
              <span>
                {checking
                  ? "Saving…"
                  : checked
                    ? `Undo ${checkedInLabel}`
                    : checkInLabel}
              </span>
            </button>
            <button
              type="button"
              className="protocol-skip"
              onClick={() => void skipDay()}
              disabled={skipping || skippedNow || checked || left <= 0}
            >
              <span>{skippedNow ? "Skipped" : skipping ? "Saving…" : left <= 0 ? "No skips left" : "Skip today"}</span>
            </button>
          </>
        ) : null}
        <button type="button" className="protocol-leave" onClick={() => setOutcome("ended_early")}>
          <span>Leave Challenge</span>
        </button>
      </div>
      {dailyActions && checkMessage ? <p className={checked || checkMessage.startsWith("Marked") ? "stat-note belonging-note" : "form-error"}>{checkMessage}</p> : null}
      {dailyActions && skipNote ? <p className="stat-note">{skipNote}</p> : null}
      {dailyActions && skipError ? <p className="form-error">{skipError}</p> : null}
      {outcome ? (
        <form ref={leaveFormRef} className="card stack protocol-form" onSubmit={submit}>
          <h2>Leave this challenge</h2>
          <p className="stat-note">This ends your enrollment. You can join again later from Find Challenges.</p>
          <label>
            What stopped you?
            <textarea
              className="field"
              value={stoppedReason}
              onChange={(event) => setStoppedReason(event.target.value)}
              required
              maxLength={500}
            />
          </label>
          <div>
            <p className="stat-label">Stars</p>
            <div className="pill-row" role="group" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button key={value} type="button" className="pill" aria-pressed={stars === value} onClick={() => setStars(value)}>
                  {value}
                </button>
              ))}
            </div>
          </div>
          <label>
            Review, optional
            <textarea className="field" value={review} onChange={(event) => setReview(event.target.value)} maxLength={2000} />
          </label>
          <fieldset className="stack">
            <legend>Side effects</legend>
            <button type="button" className="choice" aria-pressed={none} onClick={() => setNone(true)}>
              None
            </button>
            <label>
              Other
              <input
                className="field"
                value={other}
                onChange={(event) => {
                  setOther(event.target.value);
                  setNone(event.target.value.trim().length === 0);
                }}
              />
            </label>
            {other.trim() ? (
              <button type="button" className="choice" aria-pressed={otherStopped} onClick={() => setOtherStopped((value) => !value)}>
                Did this make you stop?
              </button>
            ) : null}
          </fieldset>
          <div>
            <p className="stat-label">Did you start or change any blood pressure or cholesterol medication?</p>
            <div className="pill-row" role="group" aria-label="Medication change">
              <button type="button" className="pill" aria-pressed={medicationChanged === false} onClick={() => setMedicationChanged(false)}>
                No
              </button>
              <button type="button" className="pill" aria-pressed={medicationChanged === true} onClick={() => setMedicationChanged(true)}>
                Yes
              </button>
            </div>
          </div>
          {message ? <p className="form-error">{message}</p> : null}
          <button className="btn-primary" type="submit" disabled={pending || stars < 1 || medicationChanged === null}>
            {pending ? "Leaving…" : "Leave challenge"}
          </button>
          <button type="button" className="btn-secondary" onClick={() => setOutcome(null)}>
            Back
          </button>
        </form>
      ) : null}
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
