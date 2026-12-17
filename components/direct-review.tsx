"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AmountField, BpPair, MedToggle, OutcomeCompare } from "@/components/outcome-compare";
import { anyMedicationChanged } from "@/lib/reviews/medication";

export function DirectReviewForm({
  itemId,
  missionId,
  target,
  unitPreference,
  compact = false,
  firstReview = false,
}: {
  itemId?: string;
  missionId?: string;
  target: string;
  unitPreference: "mg_dl" | "mmol_l";
  compact?: boolean;
  firstReview?: boolean;
}) {
  const router = useRouter();
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");
  const [medicationChanged, setMedicationChanged] = useState<boolean | null>(null);
  const [bpMedicationChanged, setBpMedicationChanged] = useState<boolean | null>(null);
  const [cholesterolMedicationChanged, setCholesterolMedicationChanged] = useState<boolean | null>(null);
  const [none, setNone] = useState(true);
  const [other, setOther] = useState("");
  const [otherStopped, setOtherStopped] = useState(false);
  const [shareNumbers, setShareNumbers] = useState(!compact);
  const [reportBp, setReportBp] = useState(false);
  const [reportLdl, setReportLdl] = useState(false);
  const [unit, setUnit] = useState(unitPreference);
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const [beforeSys, setBeforeSys] = useState("");
  const [beforeDia, setBeforeDia] = useState("");
  const [afterSys, setAfterSys] = useState("");
  const [afterDia, setAfterDia] = useState("");
  const [bpBeforeDate, setBpBeforeDate] = useState("");
  const [bpAfterDate, setBpAfterDate] = useState("");
  const [ldlBeforeDate, setLdlBeforeDate] = useState("");
  const [ldlAfterDate, setLdlAfterDate] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [flags, setFlags] = useState<string[]>([]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const effects = none || !other.trim()
      ? [{ effect: "None", stopped: false }]
      : [{ effect: other.trim(), stopped: otherStopped }];
    const problem = numbersProblem();

    if (problem) {
      setMessage(problem);
      return;
    }

    if (shareNumbers && reportBp && bpMedicationChanged === null) {
      setMessage("Say whether you started or changed a blood pressure medicine.");
      return;
    }

    if (shareNumbers && reportLdl && cholesterolMedicationChanged === null) {
      setMessage("Say whether you started or changed a cholesterol medicine.");
      return;
    }

    if (!shareNumbers && !compact && medicationChanged === null) {
      setMessage("Say whether you started or changed a medicine.");
      return;
    }

    if (shareNumbers && !reportBp && !reportLdl && !compact && medicationChanged === null) {
      setMessage("Say whether you started or changed a medicine.");
      return;
    }

    const points = buildPoints();
    const pairedMedication = anyMedicationChanged(
      reportBp ? bpMedicationChanged : null,
      reportLdl ? cholesterolMedicationChanged : null,
      medicationChanged,
    );

    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId,
          missionId,
          stars,
          review,
          medicationChanged: compact && (!shareNumbers || (!reportBp && !reportLdl)) ? false : pairedMedication,
          bpMedicationChanged: shareNumbers && reportBp ? bpMedicationChanged : null,
          cholesterolMedicationChanged: shareNumbers && reportLdl ? cholesterolMedicationChanged : null,
          effects,
          share: points.length > 0,
          points,
          confirmUnusual: confirm,
        }),
      });
      const body = (await response.json()) as {
        ok?: boolean;
        code?: string;
        message?: string;
        redFlags?: string[];
        held?: boolean;
        holdFailed?: boolean;
      };

      if (body.code === "needs_confirmation") {
        setConfirm(true);
        setMessage(body.message || "Are you sure?");
        return;
      }

      if (!response.ok || !body.ok) {
        setFlags([]);
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setFlags(body.redFlags ?? []);

      if (body.held) {
        router.push(`${window.location.pathname}?held=1`);
        return;
      }

      if (body.holdFailed) {
        router.push(`${window.location.pathname}?held=0`);
        return;
      }

      setMessage("Saved.");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  function numbersProblem() {
    if (!shareNumbers || (!reportBp && !reportLdl)) {
      return "";
    }

    if (reportBp && (!beforeSys || !beforeDia || !afterSys || !afterDia || !bpBeforeDate || !bpAfterDate)) {
      return "Enter both blood pressure numbers before and after, with dates.";
    }

    if (reportLdl && (!before || !after || !ldlBeforeDate || !ldlAfterDate)) {
      return "Enter the cholesterol (LDL) numbers before and after, with dates.";
    }

    return "";
  }

  function buildPoints() {
    if (numbersProblem()) {
      return [];
    }

    return [
      ...(reportBp
        ? [
            point("systolic", "start", beforeSys, "mmhg", bpBeforeDate),
            point("diastolic", "start", beforeDia, "mmhg", bpBeforeDate),
            point("systolic", "end", afterSys, "mmhg", bpAfterDate),
            point("diastolic", "end", afterDia, "mmhg", bpAfterDate),
          ]
        : []),
      ...(reportLdl
        ? [point("ldl", "start", before, unit, ldlBeforeDate), point("ldl", "end", after, unit, ldlAfterDate)]
        : []),
    ];
  }

  const numbers = shareNumbers ? (
      <fieldset className="stack review-share">
        {compact ? null : <legend>Share numbers with the community</legend>}
        {compact ? null : (
        <p className="stat-note">
          Optional. Choose blood pressure, cholesterol, or both. Shared numbers get a Verified numbers badge. Only
          pooled averages are public, not your name next to the values.
          {target === "blood_pressure" ? " This challenge is usually tracked with blood pressure." : null}
          {target === "ldl" ||
          target === "hdl" ||
          target === "triglycerides" ||
          target === "total_cholesterol" ||
          target === "apob"
            ? " This page is usually tracked with cholesterol."
            : null}
        </p>
        )}
        <div className="pill-row" role="group" aria-label="Numbers to share">
          <button type="button" className="pill" aria-pressed={reportBp} onClick={() => setReportBp((value) => !value)}>
            Blood pressure
          </button>
          <button type="button" className="pill" aria-pressed={reportLdl} onClick={() => setReportLdl((value) => !value)}>
            Cholesterol
          </button>
        </div>
        {reportBp ? (
          <div className="stack outcome-metric">
            <p className="stat-label">Blood pressure, mmHg</p>
            <OutcomeCompare
              before={{
                body: (
                  <BpPair
                    named="Before"
                    systolic={beforeSys}
                    diastolic={beforeDia}
                    onSystolic={setBeforeSys}
                    onDiastolic={setBeforeDia}
                    required
                  />
                ),
              }}
              after={{
                body: (
                  <BpPair
                    named="After"
                    systolic={afterSys}
                    diastolic={afterDia}
                    onSystolic={setAfterSys}
                    onDiastolic={setAfterDia}
                    required
                  />
                ),
              }}
            />
            <label>
              Date of the first reading
              <input className="field" type="date" value={bpBeforeDate} max={today()} onChange={(event) => setBpBeforeDate(event.target.value)} required />
            </label>
            <label>
              Date of the follow-up
              <input className="field" type="date" value={bpAfterDate} max={today()} onChange={(event) => setBpAfterDate(event.target.value)} required />
            </label>
            <p className="stat-note">The follow-up needs to be at least a week after the first reading.</p>
            <MedToggle
              id="direct-bp-med"
              question="Did you start or change a blood pressure medicine?"
              note="A yes keeps these blood pressure numbers out of community outcome totals."
              value={bpMedicationChanged}
              onChange={setBpMedicationChanged}
            />
          </div>
        ) : null}
        {reportLdl ? (
          <div className="stack outcome-metric">
            <p className="stat-label">Cholesterol (LDL)</p>
            <label className="unit-field">
              Unit
              <select className="field" value={unit} onChange={(event) => setUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl")}>
                <option value="mg_dl">mg/dL</option>
                <option value="mmol_l">mmol/L</option>
              </select>
            </label>
            <OutcomeCompare
              before={{
                body: (
                  <AmountField
                    label="Before LDL"
                    value={before}
                    onChange={setBefore}
                    required
                    decimal={unit === "mmol_l"}
                  />
                ),
              }}
              after={{
                body: (
                  <AmountField
                    label="After LDL"
                    value={after}
                    onChange={setAfter}
                    required
                    decimal={unit === "mmol_l"}
                  />
                ),
              }}
            />
            <label>
              Date of the first test
              <input className="field" type="date" value={ldlBeforeDate} max={today()} onChange={(event) => setLdlBeforeDate(event.target.value)} required />
            </label>
            <label>
              Date of the follow-up
              <input className="field" type="date" value={ldlAfterDate} max={today()} onChange={(event) => setLdlAfterDate(event.target.value)} required />
            </label>
            <p className="stat-note">The follow-up needs to be at least 4 weeks after the first test.</p>
            <MedToggle
              id="direct-chol-med"
              question="Did you start or change a cholesterol medicine?"
              note="A yes keeps these cholesterol numbers out of community outcome totals."
              value={cholesterolMedicationChanged}
              onChange={setCholesterolMedicationChanged}
            />
          </div>
        ) : null}
      </fieldset>
  ) : null;

  const submitDisabled =
    pending ||
    stars < 1 ||
    (shareNumbers && reportBp && bpMedicationChanged === null) ||
    (shareNumbers && reportLdl && cholesterolMedicationChanged === null) ||
    (!compact && !shareNumbers && medicationChanged === null) ||
    (!compact && shareNumbers && !reportBp && !reportLdl && medicationChanged === null);

  if (compact) {
    return (
      <form id="write-review" className="review-compose" onSubmit={submit}>
        <h2>{firstReview ? "Be the first to review" : "Write a review"}</h2>
        {firstReview ? (
          <>
            <p className="review-compose-lead review-compose-lead-mobile">
              You can rate this even if you tried it outside Collective Proof.
            </p>
            <p className="review-compose-lead review-compose-lead-desktop">
              Tried this outside Collective Proof? You can still leave a review.
            </p>
          </>
        ) : (
          <p className="review-compose-lead">
            Tried this outside Collective Proof? You can still leave a review.
          </p>
        )}
        <div>
          <p className="sr-only" id="direct-review-grade">
            Star rating
          </p>
          <div className="review-star-row" role="group" aria-labelledby="direct-review-grade">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className="review-star-btn"
                aria-label={`${value} of 5 stars`}
                aria-pressed={stars >= value}
                onClick={() => setStars(value)}
              >
                <ReviewStar filled={stars >= value} />
              </button>
            ))}
          </div>
        </div>
        <label>
          Your review (optional)
          <textarea
            className="field"
            value={review}
            onChange={(event) => setReview(event.target.value)}
            maxLength={2000}
            placeholder="What worked? What was difficult?"
          />
        </label>
        <button
          type="button"
          className="review-add-readings"
          aria-expanded={shareNumbers}
          onClick={() => setShareNumbers((value) => !value)}
        >
          {shareNumbers ? "Hide before & after readings" : "+ Add before & after readings"}
        </button>
        {numbers}
        {flags.map((flag) => (
          <p key={flag} className="alert-flag">
            {flag}
          </p>
        ))}
        {message ? <p className={message === "Saved." ? "stat-note" : "form-error"}>{message}</p> : null}
        <button className="btn-primary review-submit" type="submit" disabled={submitDisabled}>
          {pending ? "Saving…" : confirm ? "Yes, save this review" : "Submit review"}
        </button>
      </form>
    );
  }

  return (
    <form id="write-review" className="card stack review-form" onSubmit={submit}>
      <h2>Write a review</h2>
      {missionId ? (
        <p className="stat-note">
          You can review this challenge from past experience, even if you did not complete it through Collective Proof.
        </p>
      ) : null}
      <div>
        <p className="stat-label" id="direct-review-grade">
          Community grade
        </p>
        <div className="review-grade" role="group" aria-labelledby="direct-review-grade">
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
      {numbers}
      {shareNumbers && (reportBp || reportLdl) ? null : (
        <MedToggle
          id="direct-med"
          question="Did you start or change a blood pressure or cholesterol medicine?"
          note="A yes keeps this result out of community outcome totals."
          value={medicationChanged}
          onChange={setMedicationChanged}
        />
      )}
      {flags.map((flag) => (
        <p key={flag} className="alert-flag">
          {flag}
        </p>
      ))}
      {message ? <p className={message === "Saved." ? "stat-note" : "form-error"}>{message}</p> : null}
      <button className="btn-primary" type="submit" disabled={submitDisabled}>
        {pending ? "Saving…" : confirm ? "Yes, save this review" : "Post review"}
      </button>
    </form>
  );
}

function ReviewStar({ filled }: { filled: boolean }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6-4.4-4.3 6.1-.9L12 3Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function point(metric: string, phase: "start" | "end", value: string, unit: string, date: string) {
  return {
    metric,
    phase,
    value: Number(value),
    unit,
    measured_at: measuredAt(date),
  };
}

function measuredAt(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const noon = new Date(year, month - 1, day, 12, 0, 0, 0);
  const now = new Date();

  if (noon > now) {
    return now.toISOString();
  }

  return noon.toISOString();
}

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}
