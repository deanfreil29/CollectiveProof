"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { ChallengeReviewForm, saveChallengeReview, type ChallengeReviewDraft } from "@/components/challenge-review-form";
import { skipStatusCopy, skipsLeft } from "@/lib/missions/marks";
import { localToday } from "@/lib/missions/progress";
import { UNDO_SKIP_SQL_MESSAGE } from "@/lib/missions/types";

export function FinishMission({
  enrollmentId,
  missionName,
  target,
  conditions,
  unitPreference,
  checkedIn = false,
  skippedToday = false,
  skipsUsed = 0,
  reminder,
  checkInLabel = "Mark Complete",
  checkedInLabel = "Complete",
  dailyActions = true,
}: {
  enrollmentId: string;
  missionName: string;
  target: string;
  conditions: string[];
  unitPreference: "mg_dl" | "mmol_l";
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
  const [stoppedReason, setStoppedReason] = useState("");
  const [leftChallenge, setLeftChallenge] = useState(false);
  const [confirmReview, setConfirmReview] = useState(false);
  const reviewRef = useRef<ChallengeReviewDraft | null>(null);
  const [pending, setPending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [markedOverride, setMarkedOverride] = useState<boolean | null>(null);
  const [markedSkip, setMarkedSkip] = useState(false);
  const [skipOverride, setSkipOverride] = useState<boolean | null>(null);
  const [pendingUsed, setPendingUsed] = useState(0);
  const [skipping, setSkipping] = useState(false);
  const [message, setMessage] = useState("");
  const [checkMessage, setCheckMessage] = useState("");
  const [skipError, setSkipError] = useState("");
  const checked = markedOverride ?? checkedIn;
  const skippedNow = skipOverride ?? (skippedToday || markedSkip);
  const used = Math.max(skipsUsed, pendingUsed);
  const left = skipsLeft(used);
  const skipNote = skipStatusCopy(used, skippedNow);

  useEffect(() => {
    if (!outcome) {
      return;
    }

    leaveFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
    const undoing = skippedNow;

    if ((!undoing && (checked || left <= 0)) || skippingRef.current) {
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
      const body = (await response.json()) as {
        ok?: boolean;
        message?: string;
        skipsUsed?: number;
        skipped?: boolean;
      };

      if (!response.ok || !body.ok) {
        setSkipError(body.message || "Something went wrong. Try again.");
        return;
      }

      if (undoing && body.skipped !== false) {
        setSkipError(
          process.env.NEXT_PUBLIC_APP_ENV !== "live"
            ? UNDO_SKIP_SQL_MESSAGE
            : "That skip could not be removed. Try again.",
        );
        return;
      }

      setSkipOverride(!undoing);
      setMarkedSkip(!undoing);
      if (typeof body.skipsUsed === "number") {
        setPendingUsed(body.skipsUsed);
      } else {
        setPendingUsed(undoing ? Math.max(0, used - 1) : used + 1);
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

    const reason = stoppedReason.trim();
    const draft = reviewRef.current;

    if (!reason) {
      setMessage("Say what you are leaving, in a short note.");
      return;
    }

    if (!draft || draft.stars < 1) {
      setMessage("Choose a community grade from 1 to 5.");
      return;
    }

    if (draft.medicationChanged === null) {
      setMessage("Say whether you started or changed a medicine.");
      return;
    }

    if (draft.measurable && draft.problem) {
      setMessage(draft.problem);
      return;
    }

    setPending(true);
    setMessage("");

    try {
      let ended = leftChallenge;

      if (!ended) {
        const response = await fetch("/api/missions/finish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enrollmentId,
            outcome,
            stars: draft.stars,
            review: "",
            stoppedReason: reason,
            medicationChanged: draft.medicationChanged,
            effects: [{ effect: "None", stopped: false }],
          }),
        });
        const body = (await response.json()) as { ok?: boolean; message?: string };

        if (!response.ok || !body.ok) {
          setMessage(body.message || "Something went wrong. Try again.");
          return;
        }

        ended = true;
        setLeftChallenge(true);
      }

      if (draft.readings.length > 0) {
        const saved = await saveChallengeReview({
          enrollmentId,
          stars: draft.stars,
          medicationChanged: draft.medicationChanged,
          share: draft.share,
          readings: draft.readings,
          confirmUnusual: confirmReview,
        });

        if (saved.code === "needs_confirmation") {
          setConfirmReview(true);
          setMessage(saved.message || "Are you sure?");
          return;
        }

        if (!saved.ok) {
          setMessage(saved.message || "You left this challenge. The review could not be saved.");
          return;
        }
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
              disabled={skipping || (!skippedNow && (checked || left <= 0))}
            >
              <span>{skipping ? "Saving…" : skippedNow ? "Undo skip" : left <= 0 ? "No skips left" : "Skip today"}</span>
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
            What are you leaving
            <textarea
              className="field"
              value={stoppedReason}
              onChange={(event) => setStoppedReason(event.target.value)}
              required
              maxLength={500}
            />
          </label>
          <ChallengeReviewForm
            embedded
            enrollmentId={enrollmentId}
            name={missionName}
            target={target}
            conditions={conditions}
            unitPreference={unitPreference}
            existing={null}
            onDraft={(draft) => {
              const previous = reviewRef.current;
              reviewRef.current = draft;
              if (previous && JSON.stringify(previous.readings) !== JSON.stringify(draft.readings)) {
                setConfirmReview(false);
              }
            }}
          />
          {message ? <p className="form-error">{message}</p> : null}
          <button className="btn-primary" type="submit" disabled={pending}>
            {pending ? "Leaving…" : confirmReview ? "Yes, save this review" : leftChallenge ? "Save review" : "Leave challenge"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setOutcome(null);
              setMessage("");
              setStoppedReason("");
              setLeftChallenge(false);
              setConfirmReview(false);
            }}
          >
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
