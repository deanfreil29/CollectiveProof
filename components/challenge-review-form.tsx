"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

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
  share: boolean;
  measurable: boolean;
  problem: string;
  readings: ChallengeReviewReading[];
};

export async function saveChallengeReview(input: {
  enrollmentId: string;
  stars: number;
  medicationChanged: boolean;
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
  const [medicationChanged, setMedicationChanged] = useState<boolean | null>(null);
  const [share, setShare] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  const showBp = dual ? reportBp : target === "blood_pressure";
  const showLdl = dual && reportLdl;
  const bpReady = Boolean(before && beforeDia && after && afterDia);
  const ldlReady = Boolean(ldlBefore && ldlAfter);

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

      return "";
    }

    if (buildReadings().length > 0) {
      return "";
    }

    return showBp ? "Enter both blood pressure numbers before and after." : "Enter the before and after numbers.";
  }

  const readings = buildReadings();
  const problem = outcomeProblem();
  const onDraftRef = useRef(onDraft);
  onDraftRef.current = onDraft;
  const draftKey = JSON.stringify({ stars, medicationChanged, share, measurable, problem, readings });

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

    if (medicationChanged === null) {
      setMessage("Say whether you started or changed a medicine.");
      return;
    }

    setPending(true);
    setMessage("");

    try {
      const body = await saveChallengeReview({
        enrollmentId,
        stars,
        medicationChanged,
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
      <div>
        <h3>{embedded ? "Your review" : name}</h3>
        <p className="stat-note">Community grade is your rating. Outcome is your before and after numbers.</p>
      </div>
      {existing?.outcome ? (
        <p className="stat-note">
          Saved grade: {existing.stars} of 5. Outcome: {outcomeSummary(existing.outcome)}.
        </p>
      ) : null}
      <div>
        <p className="stat-label" id={`${enrollmentId}-grade`}>
          Community grade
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
      {dual ? (
        <div>
          <p className="stat-label" id={`${enrollmentId}-outcomes`}>
            Outcome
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
        <p className="stat-note">This challenge does not have a number to report as an outcome.</p>
      ) : showBp || showLdl || !dual ? (
        <fieldset className="stack">
          {dual ? null : <legend>Outcome</legend>}
          {showBp ? (
            <>
              {dual ? <p className="stat-label">Blood pressure</p> : null}
              <p className="stat-label">Before, mmHg</p>
              <div className="split-fields">
                <label>
                  Top
                  <input className="field" inputMode="decimal" value={before} onChange={(event) => setBefore(event.target.value)} required={!embedded} />
                </label>
                <label>
                  Bottom
                  <input className="field" inputMode="decimal" value={beforeDia} onChange={(event) => setBeforeDia(event.target.value)} required={!embedded} />
                </label>
              </div>
              <p className="stat-label">After, mmHg</p>
              <div className="split-fields">
                <label>
                  Top
                  <input className="field" inputMode="decimal" value={after} onChange={(event) => setAfter(event.target.value)} required={!embedded} />
                </label>
                <label>
                  Bottom
                  <input className="field" inputMode="decimal" value={afterDia} onChange={(event) => setAfterDia(event.target.value)} required={!embedded} />
                </label>
              </div>
            </>
          ) : null}
          {showLdl ? (
            <>
              <p className="stat-label">LDL</p>
              <label>
                Unit
                <select className="field" value={unit} onChange={(event) => setUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl")}>
                  <option value="mg_dl">mg/dL</option>
                  <option value="mmol_l">mmol/L</option>
                </select>
              </label>
              <label>
                Before
                <input className="field" inputMode="decimal" value={ldlBefore} onChange={(event) => setLdlBefore(event.target.value)} required={!embedded} />
              </label>
              <label>
                After
                <input className="field" inputMode="decimal" value={ldlAfter} onChange={(event) => setLdlAfter(event.target.value)} required={!embedded} />
              </label>
            </>
          ) : null}
          {!dual && !showBp ? (
            <>
              {weight ? (
                <label>
                  Unit
                  <select className="field" value={weightUnit} onChange={(event) => setWeightUnit(event.target.value === "kg" ? "kg" : "lb")}>
                    <option value="lb">lb</option>
                    <option value="kg">kg</option>
                  </select>
                </label>
              ) : target === "apob" ? (
                <p className="stat-note">ApoB is entered in mg/dL.</p>
              ) : (
                <label>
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
              <label>
                Before
                <input className="field" inputMode="decimal" value={before} onChange={(event) => setBefore(event.target.value)} required={!embedded} />
              </label>
              <label>
                After
                <input className="field" inputMode="decimal" value={after} onChange={(event) => setAfter(event.target.value)} required={!embedded} />
              </label>
            </>
          ) : null}
        </fieldset>
      ) : null}
      <div>
        <p className="stat-label">Did you start or change any blood pressure or cholesterol medication during this challenge?</p>
        <p className="stat-note">A yes keeps this result out of community outcome totals.</p>
        <div className="pill-row" role="group" aria-label="Medication change">
          <button type="button" className="pill" aria-pressed={medicationChanged === false} onClick={() => setMedicationChanged(false)}>
            No
          </button>
          <button type="button" className="pill" aria-pressed={medicationChanged === true} onClick={() => setMedicationChanged(true)}>
            Yes
          </button>
        </div>
      </div>
      <button type="button" className="choice" aria-pressed={share} onClick={() => setShare((value) => !value)}>
        I understand my feedback will be incorporated into the community ranking for this challenge
      </button>
      {embedded || !message ? null : <p className={message === "Saved." ? "stat-note" : "form-error"}>{message}</p>}
      {embedded ? null : (
        <button className="btn-primary" type="submit" disabled={pending || !measurable || stars < 1 || medicationChanged === null}>
          {pending ? "Saving…" : confirm ? "Yes, save this review" : "Save review"}
        </button>
      )}
    </>
  );

  if (embedded) {
    return <div className="stack challenge-review-form">{fields}</div>;
  }

  return (
    <form className="stack challenge-review-form" onSubmit={submit}>
      {fields}
    </form>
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
