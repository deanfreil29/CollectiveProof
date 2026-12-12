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
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const finishing = outcome === "completed";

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
    const draft = reviewRef.current;

    if (!reason) {
      setMessage("Write a short public review of this challenge.");
      return;
    }

    if (!draft || draft.stars < 1) {
      setMessage("Choose how effective you would rate this challenge, from 1 to 5.");
      return;
    }

    if (draft.problem) {
      setMessage(draft.problem);
      return;
    }

    if (draft.readings.length > 0 && draft.medicationChanged === null) {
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
            stars: draft.stars,
            review: reason,
            stoppedReason: outcome === "ended_early" ? reason : "",
            medicationChanged: draft.medicationChanged === true,
            bpMedicationChanged: draft.bpMedicationChanged,
            cholesterolMedicationChanged: draft.cholesterolMedicationChanged,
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
          medicationChanged: draft.medicationChanged === true,
          bpMedicationChanged: draft.bpMedicationChanged,
          cholesterolMedicationChanged: draft.cholesterolMedicationChanged,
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
        <form ref={leaveFormRef} className="card stack protocol-form" onSubmit={submit}>
          <h2>{finishing ? "Finish this challenge" : "Leave this challenge"}</h2>
          <p className="stat-note">
            {finishing
              ? "This marks the challenge complete. You can join again later from Find Challenges."
              : "This ends your enrollment. You can join again later from Find Challenges."}
          </p>
          <label>
            Leave a public review for others to learn from your experience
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
            {pending
              ? finishing
                ? "Finishing…"
                : "Leaving…"
              : confirmReview
                ? "Yes, save this review"
                : leftChallenge
                  ? "Save review"
                  : finishing
                    ? "Submit and Finish Challenge"
                    : "Submit and Leave Challenge"}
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
