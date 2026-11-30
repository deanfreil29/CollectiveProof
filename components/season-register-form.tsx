"use client";

import { useEffect, useRef, useState } from "react";

import { DraftNote } from "@/components/sql-paste";
import { formatSeasonDate, goalWithinLimit, seasonFlair } from "@/lib/seasons/rules";
import { DRAFT_REVIEW_LABEL, MAX_PERSONAL_GOAL, type SeasonMissionOption } from "@/lib/seasons/types";

type Step = "condition" | "baseline" | "high" | "direct" | "meds" | "goal" | "missions" | "confirm" | "done";

type Safety = {
  needsAcknowledgement: boolean;
  needsDirectMethod: boolean;
  rankable: boolean;
  ackMessage: string | null;
  directMessage: string | null;
  reviewLabel: string;
};

const sources = [
  { id: "lab", label: "Lab report" },
  { id: "home", label: "Home test" },
  { id: "doctor", label: "Doctor's office" },
  { id: "other", label: "Other" },
];

const methods = [
  { id: "calculated", label: "Calculated" },
  { id: "direct", label: "Direct" },
];

const meds = [
  { id: "lipid", label: "A lipid medication" },
  { id: "red_yeast_rice", label: "Red yeast rice" },
  { id: "glp1", label: "A GLP-1 medication" },
  { id: "procedure", label: "A procedure" },
  { id: "none", label: "None of these" },
];

const numberPattern = /^[0-9]+(\.[0-9]{1,2})?$/;

export function SeasonRegisterForm({
  slug,
  seasonName,
  earliest,
  latest,
  bpLaterLabel,
  reviewLabel,
  paymentNote,
  missions,
  missionNote,
}: {
  slug: string;
  seasonName: string;
  earliest: string;
  latest: string;
  bpLaterLabel: string;
  reviewLabel: string;
  paymentNote: string | null;
  missions: SeasonMissionOption[];
  missionNote: string | null;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState<Step>("condition");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [safetyCode, setSafetyCode] = useState<string | null>(null);
  const [safety, setSafety] = useState<Safety | null>(null);
  const [bib, setBib] = useState<number | null>(null);
  const [savedName, setSavedName] = useState(seasonName);
  const [rankable, setRankable] = useState(true);
  const [directNote, setDirectNote] = useState<string | null>(null);
  const [ldlValue, setLdlValue] = useState("");
  const [ldlUnit, setLdlUnit] = useState<"mg_dl" | "mmol_l">("mg_dl");
  const [measuredOn, setMeasuredOn] = useState("");
  const [source, setSource] = useState("");
  const [ldlMethod, setLdlMethod] = useState("");
  const [tgValue, setTgValue] = useState("");
  const [tgUnit, setTgUnit] = useState<"mg_dl" | "mmol_l">("mg_dl");
  const [acknowledge, setAcknowledge] = useState(false);
  const [chosenMeds, setChosenMeds] = useState<string[]>([]);
  const [goal, setGoal] = useState("");
  const [missionIds, setMissionIds] = useState<string[]>([]);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  const payload = {
    slug,
    ldlValue,
    ldlUnit,
    measuredOn,
    source,
    ldlMethod,
    tgValue,
    tgUnit,
    acknowledgeHigh: acknowledge,
    meds: chosenMeds,
    personalGoal: goal,
    missionIds,
  };

  function showProblem(body: Record<string, unknown>) {
    setError(typeof body.message === "string" ? body.message : "Something went wrong. Try again.");
    setSafetyCode(typeof body.code === "string" ? body.code : null);
  }

  async function checkBaseline() {
    const local = baselineProblem();

    if (local) {
      setError(local);
      setSafetyCode(null);
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/seasons/baseline", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json()) as Record<string, unknown>;

      if (!body.ok) {
        showProblem(body);
        return;
      }

      const nextSafety: Safety = {
        needsAcknowledgement: body.needsAcknowledgement === true,
        needsDirectMethod: body.needsDirectMethod === true,
        rankable: body.rankable !== false,
        ackMessage: typeof body.ackMessage === "string" ? body.ackMessage : null,
        directMessage: typeof body.directMessage === "string" ? body.directMessage : null,
        reviewLabel: typeof body.reviewLabel === "string" ? body.reviewLabel : reviewLabel,
      };
      setSafety(nextSafety);
      setAcknowledge(false);
      setStep(nextSafety.needsAcknowledgement ? "high" : nextSafety.needsDirectMethod ? "direct" : "meds");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  function baselineProblem() {
    if (!numberPattern.test(ldlValue)) {
      return "Enter an LDL value with at most two decimal places.";
    }

    if (!measuredOn || measuredOn < earliest || measuredOn > latest) {
      return `Enter a lab date from ${formatSeasonDate(earliest)} through ${formatSeasonDate(latest)}.`;
    }

    if (!source) {
      return "Choose where this LDL came from.";
    }

    if (!ldlMethod) {
      return "Choose the LDL method.";
    }

    if (tgValue && !numberPattern.test(tgValue)) {
      return "Enter triglycerides with at most two decimal places, or leave them blank.";
    }

    return null;
  }

  function toggleMed(id: string) {
    setChosenMeds((current) => {
      if (id === "none") {
        return current.includes("none") ? [] : ["none"];
      }

      const withoutNone = current.filter((item) => item !== "none" && item !== id);
      return current.includes(id) ? withoutNone : [...withoutNone, id];
    });
  }

  async function register() {
    if (!goalWithinLimit(goal)) {
      setError("Personal goal is too long.");
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/seasons/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json()) as Record<string, unknown>;

      const bibNumber = typeof body.bibNumber === "number" ? body.bibNumber : Number(body.bibNumber);

      if (!body.ok || !Number.isInteger(bibNumber)) {
        if (body.code === "acknowledge_high") {
          setSafety((current) => ({
            ok: true,
            needsAcknowledgement: true,
            needsDirectMethod: current?.needsDirectMethod === true,
            rankable: current?.rankable !== false,
            ackMessage:
              typeof body.ackMessage === "string" ? body.ackMessage : (current?.ackMessage ?? null),
            directMessage: current?.directMessage ?? null,
            reviewLabel:
              typeof body.reviewLabel === "string"
                ? body.reviewLabel
                : (current?.reviewLabel ?? DRAFT_REVIEW_LABEL),
          }));
          setError(null);
          setStep("high");
          return;
        }
        showProblem(body);
        return;
      }

      setBib(bibNumber);
      setSavedName(typeof body.seasonName === "string" ? body.seasonName : seasonName);
      setRankable(body.rankable !== false);
      setDirectNote(typeof body.directMessage === "string" ? body.directMessage : safety?.directMessage ?? null);
      if (typeof body.reviewLabel === "string" && safety) {
        setSafety({ ...safety, reviewLabel: body.reviewLabel });
      }
      setStep("done");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  const draftLabel = safety?.reviewLabel ?? reviewLabel;
  const showDraft = safetyCode === "ldl_range" || safetyCode === "tg_range" || safetyCode === "not_configured";

  return (
    <div className="stack">
      <h1 className="page-title" tabIndex={-1} ref={heading}>
        {titleFor(step)}
      </h1>
      {step === "condition" ? (
        <div className="choice-list">
          <button type="button" className="btn-primary btn-block" onClick={() => setStep("baseline")}>
            Cholesterol
          </button>
          <button type="button" className="btn-secondary btn-block" disabled>
            Blood pressure. {bpLaterLabel}
          </button>
          <button type="button" className="btn-secondary btn-block" disabled>
            Both. {bpLaterLabel}
          </button>
        </div>
      ) : null}
      {step === "baseline" ? (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            void checkBaseline();
          }}
        >
          <label>
            LDL
            <input
              className="field font-normal"
              inputMode="decimal"
              autoComplete="off"
              value={ldlValue}
              onChange={(event) => setLdlValue(event.target.value)}
            />
          </label>
          <label>
            Unit
            <select
              className="field font-normal"
              value={ldlUnit}
              onChange={(event) => setLdlUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl")}
            >
              <option value="mg_dl">mg/dL</option>
              <option value="mmol_l">mmol/L</option>
            </select>
          </label>
          <label>
            Date measured
            <input
              className="field font-normal"
              type="date"
              min={earliest}
              max={latest}
              value={measuredOn}
              onChange={(event) => setMeasuredOn(event.target.value)}
            />
          </label>
          <p>Use a date from {formatSeasonDate(earliest)} through {formatSeasonDate(latest)}.</p>
          <label>
            Source
            <select className="field font-normal" value={source} onChange={(event) => setSource(event.target.value)}>
              <option value="">Choose one</option>
              {sources.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            LDL method
            <select className="field font-normal" value={ldlMethod} onChange={(event) => setLdlMethod(event.target.value)}>
              <option value="">Choose one</option>
              {methods.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Triglycerides, optional
            <input
              className="field font-normal"
              inputMode="decimal"
              autoComplete="off"
              value={tgValue}
              onChange={(event) => setTgValue(event.target.value)}
            />
          </label>
          <label>
            Triglyceride unit
            <select
              className="field font-normal"
              value={tgUnit}
              onChange={(event) => setTgUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl")}
            >
              <option value="mg_dl">mg/dL</option>
              <option value="mmol_l">mmol/L</option>
            </select>
          </label>
          <button className="btn-primary btn-block" type="submit" disabled={pending}>
            {pending ? "Checking…" : "Continue"}
          </button>
          <button className="btn-secondary btn-block" type="button" onClick={() => setStep("condition")}>
            Back
          </button>
        </form>
      ) : null}
      {step === "high" ? (
        <div className="stack">
          <p>{safety?.ackMessage}</p>
          <DraftNote label={draftLabel} />
          <label className="season-check">
            <input
              type="checkbox"
              checked={acknowledge}
              onChange={(event) => setAcknowledge(event.target.checked)}
            />
            <span>I have read this</span>
          </label>
          <button
            type="button"
            className="btn-primary btn-block"
            disabled={!acknowledge}
            onClick={() => setStep(safety?.needsDirectMethod ? "direct" : "meds")}
          >
            {acknowledge ? "Continue" : "Acknowledge to continue"}
          </button>
          <button type="button" className="btn-secondary btn-block" onClick={() => setStep("baseline")}>
            Back
          </button>
        </div>
      ) : null}
      {step === "direct" ? (
        <div className="stack">
          <p>{safety?.directMessage}</p>
          <DraftNote label={draftLabel} />
          <button type="button" className="btn-primary btn-block" onClick={() => setStep("meds")}>
            Continue
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => setStep(safety?.needsAcknowledgement ? "high" : "baseline")}
          >
            Back
          </button>
        </div>
      ) : null}
      {step === "meds" ? (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            if (chosenMeds.length === 0) {
              setError("Choose a medication status.");
              return;
            }
            setError(null);
            setStep("goal");
          }}
        >
          <p>Only you can see this.</p>
          {meds.map((item) => (
            <label key={item.id} className="season-check">
              <input
                type="checkbox"
                checked={chosenMeds.includes(item.id)}
                onChange={() => toggleMed(item.id)}
              />
              <span>{item.label}</span>
            </label>
          ))}
          <button className="btn-primary btn-block" type="submit">
            Continue
          </button>
          <button
            className="btn-secondary btn-block"
            type="button"
            onClick={() => setStep(safety?.needsDirectMethod ? "direct" : safety?.needsAcknowledgement ? "high" : "baseline")}
          >
            Back
          </button>
        </form>
      ) : null}
      {step === "goal" ? (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            if (!goalWithinLimit(goal)) {
              setError("Personal goal is too long.");
              return;
            }
            setError(null);
            setStep("missions");
          }}
        >
          <p>Optional. Only you can see this.</p>
          <label>
            Personal goal
            <textarea
              className="field font-normal"
              rows={4}
              maxLength={MAX_PERSONAL_GOAL}
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
            />
          </label>
          <button className="btn-primary btn-block" type="submit">
            {goal.trim() ? "Save goal" : "Skip"}
          </button>
          <button className="btn-secondary btn-block" type="button" onClick={() => setStep("meds")}>
            Back
          </button>
        </form>
      ) : null}
      {step === "missions" ? (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            setStep("confirm");
          }}
        >
          <p>{missionNote ?? "Optional. You can choose challenges later."}</p>
          {missions.map((mission) => (
            <label key={mission.id} className="season-check">
              <input
                type="checkbox"
                checked={missionIds.includes(mission.id)}
                onChange={() =>
                  setMissionIds((current) =>
                    current.includes(mission.id)
                      ? current.filter((id) => id !== mission.id)
                      : [...current, mission.id],
                  )
                }
              />
              <span>{mission.name}</span>
            </label>
          ))}
          <button className="btn-primary btn-block" type="submit">
            {missionIds.length > 0 ? "Continue" : "Skip"}
          </button>
          <button className="btn-secondary btn-block" type="button" onClick={() => setStep("goal")}>
            Back
          </button>
        </form>
      ) : null}
      {step === "confirm" ? (
        <div className="stack">
          <p>
            {seasonName}. LDL {ldlValue} {ldlUnit === "mmol_l" ? "mmol/L" : "mg/dL"} on {formatSeasonDate(measuredOn)}.
          </p>
          {tgValue ? (
            <p>
              Triglycerides {tgValue} {tgUnit === "mmol_l" ? "mmol/L" : "mg/dL"}.
            </p>
          ) : null}
          {paymentNote ? <p>{paymentNote}</p> : null}
          <button type="button" className="btn-primary btn-block" disabled={pending} onClick={() => void register()}>
            {pending ? "Saving…" : "Register"}
          </button>
          <button type="button" className="btn-secondary btn-block" onClick={() => setStep("missions")}>
            Back
          </button>
        </div>
      ) : null}
      {step === "done" && bib !== null ? (
        <div className="stack">
          <p className="season-flair">{seasonFlair(savedName, bib)}</p>
          {!rankable && directNote ? (
            <>
              <p>{directNote}</p>
              <DraftNote label={draftLabel} />
            </>
          ) : null}
          {paymentNote ? <p>{paymentNote}</p> : null}
        </div>
      ) : null}
      {error ? (
        <div className="stack" role="alert">
          <p className="form-error">{error}</p>
          {showDraft ? <DraftNote label={draftLabel} /> : null}
        </div>
      ) : null}
    </div>
  );
}

function titleFor(step: Step) {
  const titles: Record<Step, string> = {
    condition: "Choose a condition",
    baseline: "Baseline LDL",
    high: "Review this LDL",
    direct: "LDL method",
    meds: "Medication status",
    goal: "Personal goal",
    missions: "Starting challenges",
    confirm: "Confirm",
    done: "You are entered",
  };
  return titles[step];
}
