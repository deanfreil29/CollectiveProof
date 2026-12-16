"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { AmountField, BpPair, MedToggle, OutcomeCompare } from "@/components/outcome-compare";
import { anyMedicationChanged } from "@/lib/reviews/medication";
import { outcomeSummary, type MemberOutcome } from "@/lib/reviews/outcome";

const lipidTargets = new Set(["ldl", "hdl", "triglycerides", "total_cholesterol", "apob"]);

export type ChallengeReviewReading = {
  metric: string;
  phase: "start" | "end";
  value: number;
  unit: string;
};

export type ChallengeReviewDraft = {
  stars: number;
  medicationChanged: boolean | null;
  bpMedicationChanged: boolean | null;
  cholesterolMedicationChanged: boolean | null;
  share: boolean;
  measurable: boolean;
  problem: string;
  readings: ChallengeReviewReading[];
};

export async function saveChallengeReview(input: {
  enrollmentId: string;
  stars: number;
  medicationChanged: boolean;
  bpMedicationChanged: boolean | null;
  cholesterolMedicationChanged: boolean | null;
  share: boolean;
  readings: ChallengeReviewReading[];
  confirmUnusual: boolean;
}) {
  const response = await fetch("/api/reviews/challenge", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const body = (await response.json()) as { ok?: boolean; code?: string; message?: string };

  return {
    ok: response.ok && body.ok === true,
    code: body.code,
    message: body.message,
  };
}

export function ChallengeReviewForm({
  enrollmentId,
  name,
  target,
  conditions = [],
  unitPreference,
  existing,
  embedded = false,
  compact = false,
  reviewNote,
  onReviewNote,
  onDraft,
}: {
  enrollmentId: string;
  name: string;
  target: string;
  conditions?: string[];
  unitPreference: "mg_dl" | "mmol_l";
  existing: { stars: number; outcome: MemberOutcome | null } | null;
  /** Renders the fields inside a parent form, without a second submit button. */
  embedded?: boolean;
  compact?: boolean;
  reviewNote?: string;
  onReviewNote?: (value: string) => void;
  onDraft?: (draft: ChallengeReviewDraft) => void;
}) {
  const router = useRouter();
  const dual = conditions.includes("blood_pressure") && conditions.includes("cholesterol");
  const lipid = !dual && lipidTargets.has(target);
  const weight = !dual && target === "weight";
  const measurable = dual || target === "blood_pressure" || lipidTargets.has(target) || target === "weight";
  const savedLdl =
    existing?.outcome?.ldl ??
    (existing?.outcome && existing.outcome.unit !== "mmhg" && existing.outcome.beforeDia === undefined ? existing.outcome : null);
  const [shareOutcomes, setShareOutcomes] = useState<boolean | null>(compact ? false : embedded ? null : true);
  const [reportBp, setReportBp] = useState(existing ? Boolean(existing.outcome && (existing.outcome.unit === "mmhg" || existing.outcome.beforeDia !== undefined)) : true);
  const [reportLdl, setReportLdl] = useState(existing ? Boolean(savedLdl) : true);
  const [stars, setStars] = useState(existing?.stars ?? 0);
  const savedUnit = savedLdl?.unit ?? existing?.outcome?.unit;
  const [unit, setUnit] = useState<"mg_dl" | "mmol_l">(savedUnit === "mmol_l" || savedUnit === "mg_dl" ? savedUnit : unitPreference);
  const [weightUnit, setWeightUnit] = useState(existing?.outcome?.unit === "kg" ? "kg" : "lb");
  const savedBp = Boolean(existing?.outcome && (existing.outcome.unit === "mmhg" || existing.outcome.beforeDia !== undefined));
  const [before, setBefore] = useState(!dual || savedBp ? (existing?.outcome ? String(existing.outcome.before) : "") : "");
  const [after, setAfter] = useState(!dual || savedBp ? (existing?.outcome ? String(existing.outcome.after) : "") : "");
  const [beforeDia, setBeforeDia] = useState(existing?.outcome?.beforeDia !== undefined ? String(existing.outcome.beforeDia) : "");
  const [afterDia, setAfterDia] = useState(existing?.outcome?.afterDia !== undefined ? String(existing.outcome.afterDia) : "");
  const [ldlBefore, setLdlBefore] = useState(savedLdl ? String(savedLdl.before) : "");
  const [ldlAfter, setLdlAfter] = useState(savedLdl ? String(savedLdl.after) : "");
  const [bpMedicationChanged, setBpMedicationChanged] = useState<boolean | null>(null);
  const [cholesterolMedicationChanged, setCholesterolMedicationChanged] = useState<boolean | null>(null);
  const [medicationChanged, setMedicationChanged] = useState<boolean | null>(null);
  const [share, setShare] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  const wantOutcomes = !embedded || shareOutcomes === true;
  const showBp = wantOutcomes && (dual ? reportBp : target === "blood_pressure");
  const showLdl = wantOutcomes && dual && reportLdl;
  const showCholesterolMed = showLdl || (wantOutcomes && lipid);
  const showGenericMed = wantOutcomes && measurable && !showBp && !showCholesterolMed;
  const bpReady = Boolean(before && beforeDia && after && afterDia);
  const ldlReady = Boolean(ldlBefore && ldlAfter);
  const pairedMedicationChanged = anyMedicationChanged(bpMedicationChanged, cholesterolMedicationChanged, medicationChanged);
  const medicationAnswered =
    (!showBp || bpMedicationChanged !== null) &&
    (!showCholesterolMed || cholesterolMedicationChanged !== null) &&
    (!showGenericMed || medicationChanged !== null);

  function buildReadings() {
    if (dual) {
      return [
        ...(showBp && bpReady ? pressurePoints() : []),
        ...(showLdl && ldlReady ? [point("ldl", "start", ldlBefore, unit), point("ldl", "end", ldlAfter, unit)] : []),
      ];
    }

    if (showBp) {
      return bpReady ? pressurePoints() : [];
    }

    if (!before || !after) {
      return [];
    }

    const chosen = weight ? weightUnit : lipid ? unit : "";

    if (!chosen) {
      return [];
    }

    return [point(target, "start", before, chosen), point(target, "end", after, chosen)];
  }

  function pressurePoints() {
    return [
      point("systolic", "start", before),
      point("diastolic", "start", beforeDia),
      point("systolic", "end", after),
      point("diastolic", "end", afterDia),
    ];
  }

  function outcomeProblem() {
    if (embedded && shareOutcomes !== true) {
      return "";
    }

    if (!measurable) {
      return "";
    }

    if (dual) {
      if (!reportBp && !reportLdl) {
        return "Choose blood pressure, LDL, or both.";
      }

      if (reportBp && !bpReady) {
        return "Enter both blood pressure numbers before and after.";
      }

      if (reportLdl && !ldlReady) {
        return "Enter the LDL before and after numbers.";
      }
    } else if (buildReadings().length === 0) {
      return showBp ? "Enter both blood pressure numbers before and after." : "Enter the before and after numbers.";
    }

    if (showBp && bpMedicationChanged === null) {
      return "Say whether you started or changed a blood pressure medicine.";
    }

    if (showCholesterolMed && cholesterolMedicationChanged === null) {
      return "Say whether you started or changed a cholesterol medicine.";
    }

    if (showGenericMed && medicationChanged === null) {
      return "Say whether you started or changed a medicine.";
    }

    return "";
  }

  const readings = buildReadings();
  const problem = outcomeProblem();
  const onDraftRef = useRef(onDraft);
  onDraftRef.current = onDraft;
  const draftKey = JSON.stringify({
    stars,
    medicationChanged: medicationAnswered ? pairedMedicationChanged : null,
    bpMedicationChanged,
    cholesterolMedicationChanged,
    share,
    measurable,
    problem,
    readings,
  });

  useEffect(() => {
    if (!embedded) {
      return;
    }

    onDraftRef.current?.(JSON.parse(draftKey) as ChallengeReviewDraft);
  }, [embedded, draftKey]);

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (problem) {
      setMessage(problem);
      return;
    }

    setPending(true);
    setMessage("");

    try {
      const body = await saveChallengeReview({
        enrollmentId,
        stars,
        medicationChanged: pairedMedicationChanged,
        bpMedicationChanged,
        cholesterolMedicationChanged,
        share,
        readings,
        confirmUnusual: confirm,
      });

      if (body.code === "needs_confirmation") {
        setConfirm(true);
        setMessage(body.message || "Are you sure?");
        return;
      }

      if (!body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setConfirm(false);
      setMessage("Saved.");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  const fields: ReactNode = (
    <>
      {embedded ? null : <h3>{name}</h3>}
      {compact || !existing?.outcome ? null : (
        <p className="stat-note">
          Saved grade: {existing.stars} of 5. Outcome: {outcomeSummary(existing.outcome)}.
        </p>
      )}
      {compact ? (
        <div>
          <p className="sr-only" id={`${enrollmentId}-grade`}>
            Star rating
          </p>
          <div className="review-star-row" role="group" aria-labelledby={`${enrollmentId}-grade`}>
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
      ) : (
        <div>
          <p className="stat-label" id={`${enrollmentId}-grade`}>
            How effective would you rate this challenge?
          </p>
          <div className="review-grade" role="group" aria-labelledby={`${enrollmentId}-grade`}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className="pill"
                aria-pressed={stars === value}
                onClick={() => setStars(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      )}
      {compact && onReviewNote ? (
        <label>
          Your review (optional)
          <textarea
            className="field"
            value={reviewNote ?? ""}
            onChange={(event) => onReviewNote(event.target.value)}
            maxLength={2000}
            placeholder="What worked? What was difficult?"
          />
        </label>
      ) : null}
      {compact && measurable ? (
        <button
          type="button"
          className="review-add-readings"
          aria-expanded={shareOutcomes === true}
          onClick={() => setShareOutcomes((value) => (value === true ? false : true))}
        >
          {shareOutcomes === true ? "Hide before & after readings" : "+ Add before & after readings"}
        </button>
      ) : null}
      {compact || !embedded || !measurable ? null : (
        <div>
          <p className="stat-label" id={`${enrollmentId}-share-outcomes`}>
            Would you like to share your outcomes? (Encouraged)
          </p>
          <div className="pill-row" role="group" aria-labelledby={`${enrollmentId}-share-outcomes`}>
            <button type="button" className="pill" aria-pressed={shareOutcomes === true} onClick={() => setShareOutcomes(true)}>
              Yes
            </button>
            <button type="button" className="pill" aria-pressed={shareOutcomes === false} onClick={() => setShareOutcomes(false)}>
              No
            </button>
          </div>
        </div>
      )}
      {dual && wantOutcomes ? (
        <div>
          <p className="stat-label" id={`${enrollmentId}-outcomes`}>
            {embedded ? "Which numbers?" : "Outcome"}
          </p>
          <div className="pill-row" role="group" aria-labelledby={`${enrollmentId}-outcomes`}>
            <button type="button" className="pill" aria-pressed={reportBp} onClick={() => setReportBp((value) => !value)}>
              Blood pressure
            </button>
            <button type="button" className="pill" aria-pressed={reportLdl} onClick={() => setReportLdl((value) => !value)}>
              LDL
            </button>
          </div>
        </div>
      ) : null}
      {!measurable ? (
        embedded ? null : <p className="stat-note">This challenge does not have a number to report as an outcome.</p>
      ) : wantOutcomes && (showBp || showLdl || !dual) ? (
        <fieldset className="stack outcome-block">
          {dual || embedded ? null : <legend>Outcome</legend>}
          {showBp ? (
            <div className="stack outcome-metric">
              <p className="stat-label">Blood pressure, mmHg</p>
              <OutcomeCompare
                before={{
                  body: (
                    <BpPair
                      named="Before"
                      systolic={before}
                      diastolic={beforeDia}
                      onSystolic={setBefore}
                      onDiastolic={setBeforeDia}
                      required={!embedded}
                    />
                  ),
                }}
                after={{
                  body: (
                    <BpPair
                      named="After"
                      systolic={after}
                      diastolic={afterDia}
                      onSystolic={setAfter}
                      onDiastolic={setAfterDia}
                      required={!embedded}
                    />
                  ),
                }}
              />
              <MedToggle
                id={`${enrollmentId}-bp-med`}
                question="Did you start or change a blood pressure medicine during this challenge?"
                note="A yes keeps these blood pressure numbers out of community outcome totals."
                value={bpMedicationChanged}
                onChange={setBpMedicationChanged}
              />
            </div>
          ) : null}
          {showLdl ? (
            <div className="stack outcome-metric">
              <p className="stat-label">Cholesterol</p>
              <p className="stat-note">LDL</p>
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
                      value={ldlBefore}
                      onChange={setLdlBefore}
                      required={!embedded}
                      decimal={unit === "mmol_l"}
                    />
                  ),
                }}
                after={{
                  body: (
                    <AmountField
                      label="After LDL"
                      value={ldlAfter}
                      onChange={setLdlAfter}
                      required={!embedded}
                      decimal={unit === "mmol_l"}
                    />
                  ),
                }}
              />
              <MedToggle
                id={`${enrollmentId}-chol-med`}
                question="Did you start or change a cholesterol medicine during this challenge?"
                note="A yes keeps these cholesterol numbers out of community outcome totals."
                value={cholesterolMedicationChanged}
                onChange={setCholesterolMedicationChanged}
              />
            </div>
          ) : null}
          {!dual && !showBp ? (
            <div className="stack outcome-metric">
              {weight ? (
                <label className="unit-field">
                  Unit
                  <select className="field" value={weightUnit} onChange={(event) => setWeightUnit(event.target.value === "kg" ? "kg" : "lb")}>
                    <option value="lb">lb</option>
                    <option value="kg">kg</option>
                  </select>
                </label>
              ) : target === "apob" ? (
                <p className="stat-note">ApoB is entered in mg/dL.</p>
              ) : (
                <label className="unit-field">
                  Unit
                  <select
                    className="field"
                    value={unit}
                    onChange={(event) => setUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl")}
                  >
                    <option value="mg_dl">mg/dL</option>
                    <option value="mmol_l">mmol/L</option>
                  </select>
                </label>
              )}
              <OutcomeCompare
                before={{
                  body: (
                    <AmountField
                      label="Before"
                      value={before}
                      onChange={setBefore}
                      required={!embedded}
                      decimal={unit === "mmol_l"}
                    />
                  ),
                }}
                after={{
                  body: (
                    <AmountField
                      label="After"
                      value={after}
                      onChange={setAfter}
                      required={!embedded}
                      decimal={unit === "mmol_l"}
                    />
                  ),
                }}
              />
              {lipid ? (
                <MedToggle
                  id={`${enrollmentId}-chol-med`}
                  question="Did you start or change a cholesterol medicine during this challenge?"
                  note="A yes keeps these cholesterol numbers out of community outcome totals."
                  value={cholesterolMedicationChanged}
                  onChange={setCholesterolMedicationChanged}
                />
              ) : (
                <MedToggle
                  id={`${enrollmentId}-med`}
                  question="Did you start or change a medicine that could affect this result?"
                  note="A yes keeps this result out of community outcome totals."
                  value={medicationChanged}
                  onChange={setMedicationChanged}
                />
              )}
            </div>
          ) : null}
        </fieldset>
      ) : null}
      {compact ? null : (
        <button type="button" className="choice" aria-pressed={share} onClick={() => setShare((value) => !value)}>
          I understand my feedback will be incorporated into the community ranking for this challenge
        </button>
      )}
      {embedded || !message ? null : <p className={message === "Saved." ? "stat-note" : "form-error"}>{message}</p>}
      {embedded ? null : (
        <button className="btn-primary" type="submit" disabled={pending || !measurable || stars < 1 || Boolean(problem)}>
          {pending ? "Saving…" : confirm ? "Yes, save this review" : "Save review"}
        </button>
      )}
    </>
  );

  if (embedded) {
    return <div className={compact ? "review-compose-fields" : "stack challenge-review-form"}>{fields}</div>;
  }

  return (
    <form className="stack challenge-review-form" onSubmit={submit}>
      {fields}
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

function point(metric: string, phase: "start" | "end", value: string, unit = "mmhg") {
  return {
    metric,
    phase,
    value: Number(value),
    unit,
  };
}
