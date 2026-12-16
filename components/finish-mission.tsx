"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { ChallengeReviewForm, saveChallengeReview, type ChallengeReviewDraft } from "@/components/challenge-review-form";

export function FinishMission({
  enrollmentId,
  missionName,
  target,
  conditions,
  unitPreference,
  reminder,
  canComplete = false,
}: {
  enrollmentId: string;
  missionName: string;
  target: string;
  conditions: string[];
  unitPreference: "mg_dl" | "mmol_l";
  reminder?: ReactNode;
  canComplete?: boolean;
}) {
  const router = useRouter();
  const leaveFormRef = useRef<HTMLFormElement>(null);
  const [outcome, setOutcome] = useState<"ended_early" | "completed" | null>(null);
  const [stoppedReason, setStoppedReason] = useState("");
  const [leftChallenge, setLeftChallenge] = useState(false);
  const [confirmReview, setConfirmReview] = useState(false);
  const reviewRef = useRef<ChallengeReviewDraft | null>(null);
  const [draft, setDraft] = useState<ChallengeReviewDraft | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const finishing = outcome === "completed";
  const submitDisabled = pending || !draft || draft.stars < 1 || Boolean(draft.problem);

  useEffect(() => {
    if (!outcome) {
      return;
    }

    leaveFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [outcome]);

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (!outcome) {
      return;
    }

    const reason = stoppedReason.trim();
    const current = reviewRef.current ?? draft;

    if (!current || current.stars < 1) {
      setMessage("Choose a star rating from 1 to 5.");
      return;
    }

    if (current.problem) {
      setMessage(current.problem);
      return;
    }

    if (current.readings.length > 0 && current.medicationChanged === null) {
      setMessage("Say whether you started or changed a medicine.");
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
            stars: current.stars,
            review: reason,
            stoppedReason: outcome === "ended_early" ? reason.slice(0, 500) || "Left early" : "",
            medicationChanged: current.readings.length > 0 ? current.medicationChanged === true : false,
            bpMedicationChanged: current.bpMedicationChanged,
            cholesterolMedicationChanged: current.cholesterolMedicationChanged,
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

      if (current.readings.length > 0) {
        const saved = await saveChallengeReview({
          enrollmentId,
          stars: current.stars,
          medicationChanged: current.medicationChanged === true,
          bpMedicationChanged: current.bpMedicationChanged,
          cholesterolMedicationChanged: current.cholesterolMedicationChanged,
          share: current.readings.length > 0,
          readings: current.readings,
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

      router.push(finishing ? "/missions" : "/missions?left=1");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="protocol-finish">
      <div className="protocol-actions">
        {reminder}
        <button
          type="button"
          className={canComplete ? "protocol-submit" : "protocol-leave"}
          onClick={() => setOutcome(canComplete ? "completed" : "ended_early")}
        >
          <span>{canComplete ? "Finish Challenge" : "Leave Challenge"}</span>
        </button>
      </div>
      {outcome ? (
        <form ref={leaveFormRef} className="card stack review-compose protocol-form" onSubmit={submit}>
          <h2>{finishing ? "Finish this challenge" : "Leave this challenge"}</h2>
          <p className="review-compose-lead">
            {finishing
              ? "This marks the challenge complete. Rate it so others can learn from your experience."
              : "This ends your enrollment. Rate it so others can learn from your experience."}
          </p>
          <ChallengeReviewForm
            compact
            embedded
            enrollmentId={enrollmentId}
            name={missionName}
            target={target}
            conditions={conditions}
            unitPreference={unitPreference}
            existing={null}
            reviewNote={stoppedReason}
            onReviewNote={setStoppedReason}
            onDraft={(next) => {
              const previous = reviewRef.current;
              reviewRef.current = next;
              setDraft(next);
              if (previous && JSON.stringify(previous.readings) !== JSON.stringify(next.readings)) {
                setConfirmReview(false);
              }
            }}
          />
          {message ? <p className="form-error">{message}</p> : null}
          <button className="btn-primary review-submit" type="submit" disabled={submitDisabled}>
            {pending
              ? "Submitting…"
              : confirmReview
                ? "Yes, save this review"
                : leftChallenge
                  ? "Save review"
                  : "Submit review"}
          </button>
          <button
            type="button"
            className="review-compose-back"
            onClick={() => {
              setOutcome(null);
              setMessage("");
              setStoppedReason("");
              setLeftChallenge(false);
              setConfirmReview(false);
              setDraft(null);
            }}
          >
            Back
          </button>
        </form>
      ) : null}
    </div>
  );
}
