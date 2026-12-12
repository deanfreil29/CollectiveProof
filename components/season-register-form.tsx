"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { BpTechniqueButton } from "@/components/bp-technique-dialog";
import { KeepReadingsPrivate } from "@/components/keep-readings-private";
import { challengePhoto, MissionArt } from "@/components/mission-art";
import { Photo } from "@/components/photo";
import { DraftNote } from "@/components/sql-paste";
import { seasonMedGroups, seasonMedKinds, seasonMeds } from "@/lib/seasons/meds";
import { formatSeasonDate, goalWithinLimit, seasonFlair } from "@/lib/seasons/rules";
import {
  CONDITION_LABEL,
  DRAFT_REVIEW_LABEL,
  type SeasonCondition,
  type SeasonMissionOption,
  type SeasonTarget,
} from "@/lib/seasons/types";

type LipidSafety = {
  needsAcknowledgement: boolean;
  needsDirectMethod: boolean;
  rankable: boolean;
  ackMessage: string | null;
  directMessage: string | null;
  reviewLabel: string;
};

type BpSafety = {
  needsRedFlag: boolean;
  needsDoctorKnows: boolean;
  redFlagMessage: string | null;
  redFlagConfirm: string | null;
  doctorKnowsMessage: string | null;
  doctorKnowsConfirm: string | null;
  reviewLabel: string;
};

type Entered = {
  condition: SeasonCondition;
  bibNumber: number;
  rankable: boolean;
  emailed: boolean;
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

type BpDay = { id: string; date: string; systolic: string; diastolic: string };

function blankBpDay(): BpDay {
  return { id: crypto.randomUUID(), date: "", systolic: "", diastolic: "" };
}

function goalLabel(choice: string, custom: string, targets: SeasonTarget[]) {
  if (choice === "custom") return custom.trim();
  return targets.find((target) => target.id === choice)?.label ?? "";
}

function inclusiveDays(start: string, end: string) {
  const first = Date.parse(`${start}T00:00:00Z`);
  const last = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(first) || !Number.isFinite(last) || last < first) return 7;
  return Math.round((last - first) / 86400000) + 1;
}

function LipidNumber({
  label,
  value,
  onChange,
  onEdit,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onEdit: () => void;
}) {
  return (
    <label>
      {label}
      <input
        className="field font-normal"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          onEdit();
        }}
      />
    </label>
  );
}

function labMeasuredAt(isoDate: string) {
  const noon = new Date(noonInLosAngeles(isoDate));
  return (noon.getTime() > Date.now() ? new Date() : noon).toISOString();
}

function noonInLosAngeles(isoDate: string) {
  for (const offset of ["-08:00", "-07:00"]) {
    const instant = new Date(`${isoDate}T12:00:00${offset}`);
    if (Number.isNaN(instant.getTime())) continue;
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    }).formatToParts(instant);
    const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
    if (`${part("year")}-${part("month")}-${part("day")}` === isoDate && part("hour") === "12") {
      return instant.toISOString();
    }
  }
  return new Date(`${isoDate}T20:00:00Z`).toISOString();
}

const lipidMetric = new Set(["ldl", "hdl", "triglycerides", "total_cholesterol"]);
const numberPattern = /^[0-9]+(\.[0-9]{1,2})?$/;
const wholePattern = /^[0-9]{2,3}$/;

export function SeasonRegisterForm({
  slug,
  seasonName,
  earliest,
  latest,
  bpWeek,
  bpMinDays,
  retestWindow,
  bpFinalWeek,
  entered: alreadyEntered,
  reviewLabel,
  today,
  missions,
  missionNote,
  ldlTargets,
  apobTargets,
  bpTargets,
}: {
  slug: string;
  seasonName: string;
  earliest: string | null;
  latest: string | null;
  bpWeek: { start: string; end: string };
  bpMinDays: number;
  retestWindow: { start: string; end: string };
  bpFinalWeek: { start: string; end: string };
  entered: SeasonCondition[];
  reviewLabel: string;
  today: string;
  missions: SeasonMissionOption[];
  missionNote: string | null;
  ldlTargets: SeasonTarget[];
  apobTargets: SeasonTarget[];
  bpTargets: SeasonTarget[];
}) {
  const lipidOpen = earliest !== null && latest !== null;
  const [chosen, setChosen] = useState<SeasonCondition[]>(() => {
    const open: SeasonCondition[] = [];
    if (!alreadyEntered.includes("blood_pressure")) open.push("blood_pressure");
    if (!alreadyEntered.includes("cholesterol") && lipidOpen) open.push("cholesterol");
    return open.length === 1 ? open : [];
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [lipidSafety, setLipidSafety] = useState<LipidSafety | null>(null);
  const [bpSafety, setBpSafety] = useState<BpSafety | null>(null);
  const [entered, setEntered] = useState<Entered[]>([]);
  const [marker, setMarker] = useState<"ldl" | "apob">("ldl");
  const [unit, setUnit] = useState<"mg_dl" | "mmol_l">("mg_dl");
  const [measuredOn, setMeasuredOn] = useState("");
  const [source, setSource] = useState("");
  const [ldlMethod, setLdlMethod] = useState("");
  const [totalCholesterol, setTotalCholesterol] = useState("");
  const [ldl, setLdl] = useState("");
  const [hdl, setHdl] = useState("");
  const [triglycerides, setTriglycerides] = useState("");
  const [apob, setApob] = useState("");
  const [acknowledge, setAcknowledge] = useState(false);
  const [bpDays, setBpDays] = useState<BpDay[]>(() => [blankBpDay(), blankBpDay(), blankBpDay()]);
  const [seenDoctor, setSeenDoctor] = useState(false);
  const [doctorKnows, setDoctorKnows] = useState(false);
  const [chosenMeds, setChosenMeds] = useState<string[]>([]);
  const [medQuery, setMedQuery] = useState("");
  const [bpGoalChoice, setBpGoalChoice] = useState("");
  const [bpCustomGoal, setBpCustomGoal] = useState("");
  const [lipidGoalChoice, setLipidGoalChoice] = useState("");
  const [lipidCustomGoal, setLipidCustomGoal] = useState("");
  const [missionIds, setMissionIds] = useState<string[]>([]);
  const [missionQuery, setMissionQuery] = useState("");
  const [keepPrivate, setKeepPrivate] = useState(false);
  const [logNote, setLogNote] = useState<string | null>(null);

  const wantsCholesterol = chosen.includes("cholesterol");
  const wantsBp = chosen.includes("blood_pressure");
  const markerLabel = marker === "apob" ? "ApoB" : "LDL";
  const lipidTargets = marker === "apob" ? apobTargets : ldlTargets;
  const bpGoal = goalLabel(bpGoalChoice, bpCustomGoal, bpTargets);
  const lipidGoal = goalLabel(lipidGoalChoice, lipidCustomGoal, lipidTargets);
  const medTerm = medQuery.trim().toLowerCase();
  const windowOpen = today >= bpWeek.start;

  const listedMissions = useMemo(() => {
    const term = missionQuery.trim().toLowerCase();
    return missions.filter((mission) => {
      if (term && !mission.name.toLowerCase().includes(term)) return false;
      if (chosen.length === 2 || chosen.length === 0) return chosen.length === 2;
      const forBp = mission.conditions.includes("blood_pressure") || mission.target === "blood_pressure";
      const forLipid = mission.conditions.includes("cholesterol") || lipidMetric.has(mission.target);
      if (wantsBp) return forBp || (!forBp && !forLipid);
      return forLipid || (!forBp && !forLipid);
    });
  }, [chosen.length, missionQuery, missions, wantsBp]);

  function showProblem(body: Record<string, unknown>) {
    setError(typeof body.message === "string" ? body.message : "Something went wrong. Try again.");
    setErrorCode(typeof body.code === "string" ? body.code : null);
  }

  async function post(path: string, payload: Record<string, unknown>) {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    return (await response.json()) as Record<string, unknown>;
  }

  function toggleCondition(condition: SeasonCondition) {
    setChosen((current) =>
      current.includes(condition) ? current.filter((item) => item !== condition) : [...current, condition],
    );
    setError(null);
  }

  function toggleMed(id: string) {
    setChosenMeds((current) => {
      if (id === "none") return current.includes("none") ? [] : ["none"];
      const withoutNone = current.filter((item) => item !== "none" && item !== id);
      return current.includes(id) ? withoutNone : [...withoutNone, id];
    });
  }

  function clearLipidCheck() {
    setLipidSafety(null);
    setAcknowledge(false);
  }

  function lipidPanel() {
    const rows: { metric: string; value: string; unit: string }[] = [];
    const add = (metric: string, raw: string, readingUnit: string) => {
      const trimmed = raw.trim();
      if (trimmed) rows.push({ metric, value: trimmed, unit: readingUnit });
    };
    add("total_cholesterol", totalCholesterol, unit);
    add("ldl", ldl, unit);
    add("hdl", hdl, unit);
    add("triglycerides", triglycerides, unit);
    add("apob", apob, "mg_dl");
    return rows;
  }

  function baselineProblem() {
    const ranked = marker === "apob" ? apob : ldl;
    if (!numberPattern.test(ranked.trim())) {
      return `Enter ${markerLabel}. That is the number this season ranks.`;
    }
    if (!earliest || !latest || !measuredOn || measuredOn < earliest || measuredOn > latest) {
      return earliest && latest
        ? `Enter a lab date from ${formatSeasonDate(earliest)} through ${formatSeasonDate(latest)}.`
        : "The starting lab window is not open.";
    }
    if (!source) return "Choose where this lab came from.";
    if (ldl.trim() && !ldlMethod) return "Choose the LDL method.";
    const optional: [string, string][] = [
      ["total cholesterol", totalCholesterol],
      ["LDL", ldl],
      ["HDL", hdl],
      ["triglycerides", triglycerides],
      ["ApoB", apob],
    ];
    for (const [label, raw] of optional) {
      if (raw.trim() && !numberPattern.test(raw.trim())) {
        return `Enter ${label} with at most two decimal places, or leave it blank.`;
      }
    }
    return null;
  }

  function filledBpDays() {
    return bpDays.filter((day) => day.date || day.systolic || day.diastolic);
  }

  function bpProblem() {
    const rows = filledBpDays();
    if (!windowOpen) {
      return `The starting week is ${formatSeasonDate(bpWeek.start)} through ${formatSeasonDate(bpWeek.end)}. You can enter these numbers once that week begins.`;
    }
    if (rows.length < bpMinDays) {
      return `Enter at least ${bpMinDays} different days from ${formatSeasonDate(bpWeek.start)} through ${formatSeasonDate(bpWeek.end)}.`;
    }
    const seen = new Set<string>();
    for (const [index, day] of rows.entries()) {
      const label = `Day ${index + 1}`;
      if (!day.date || !day.systolic || !day.diastolic) return `${label} needs a date, a top number, and a bottom number.`;
      if (day.date < bpWeek.start || day.date > bpWeek.end) {
        return `Use a date from ${formatSeasonDate(bpWeek.start)} through ${formatSeasonDate(bpWeek.end)}.`;
      }
      if (day.date > today) return `${formatSeasonDate(day.date)} has not happened yet.`;
      if (seen.has(day.date)) return "Use a different date for each day.";
      seen.add(day.date);
      if (!wholePattern.test(day.systolic) || !wholePattern.test(day.diastolic)) {
        return "Enter both blood pressure numbers as whole numbers.";
      }
      if (Number(day.diastolic) >= Number(day.systolic)) {
        return "The top number should be higher than the bottom number.";
      }
    }
    return null;
  }

  function updateBpDay(id: string, patch: Partial<BpDay>) {
    setBpDays((current) => current.map((day) => (day.id === id ? { ...day, ...patch } : day)));
    setBpSafety(null);
    setSeenDoctor(false);
    setDoctorKnows(false);
  }

  async function submit() {
    if (chosen.length === 0) {
      setError("Choose blood pressure, cholesterol, or both.");
      return;
    }

    if (wantsCholesterol) {
      const local = baselineProblem();
      if (local) {
        setError(local);
        setErrorCode(null);
        return;
      }
      if (!lipidGoal) {
        setError(lipidGoalChoice === "custom" ? `Write your ${markerLabel} goal.` : `Choose an ${markerLabel} goal, or write your own.`);
        return;
      }
      if (!goalWithinLimit(lipidGoal)) {
        setError("That goal is too long.");
        return;
      }
    }

    const readyDays = wantsBp ? filledBpDays() : [];
    if (wantsBp) {
      const local = bpProblem();
      if (local) {
        setError(local);
        setErrorCode(null);
        return;
      }
      if (!bpGoal) {
        setError(bpGoalChoice === "custom" ? "Write your blood pressure goal." : "Choose a blood pressure goal, or write your own.");
        return;
      }
      if (!goalWithinLimit(bpGoal)) {
        setError("That goal is too long.");
        return;
      }
    }

    if (chosenMeds.length === 0) {
      setError("Choose a medication status.");
      return;
    }

    setPending(true);
    setError(null);
    setErrorCode(null);

    const rankedValue = (marker === "apob" ? apob : ldl).trim();
    const lipidPayload = {
      slug,
      marker,
      value: rankedValue,
      unit: marker === "apob" ? "mg_dl" : unit,
      measuredOn,
      source,
      ldlMethod,
      tgValue: triglycerides.trim(),
      tgUnit: unit,
      panel: lipidPanel(),
    };
    const average = readyDays.length
      ? {
          systolic: String(Math.round(readyDays.reduce((sum, day) => sum + Number(day.systolic), 0) / readyDays.length)),
          diastolic: String(Math.round(readyDays.reduce((sum, day) => sum + Number(day.diastolic), 0) / readyDays.length)),
        }
      : { systolic: "", diastolic: "" };
    const bpPayload = {
      slug,
      systolic: average.systolic,
      diastolic: average.diastolic,
      days: readyDays.map((day) => ({ measuredOn: day.date, systolic: day.systolic, diastolic: day.diastolic })),
    };

    try {
      if (wantsCholesterol) {
        const body = await post("/api/seasons/baseline", lipidPayload);
        if (!body.ok) {
          showProblem(body);
          return;
        }
        const next: LipidSafety = {
          needsAcknowledgement: body.needsAcknowledgement === true,
          needsDirectMethod: body.needsDirectMethod === true,
          rankable: body.rankable !== false,
          ackMessage: typeof body.ackMessage === "string" ? body.ackMessage : null,
          directMessage: typeof body.directMessage === "string" ? body.directMessage : null,
          reviewLabel: typeof body.reviewLabel === "string" ? body.reviewLabel : reviewLabel,
        };
        setLipidSafety(next);
        if (next.needsAcknowledgement && !acknowledge) {
          setError("Read the note about this number and check the box, then sign up again.");
          return;
        }
      }

      if (wantsBp) {
        const body = await post("/api/seasons/bp-check", bpPayload);
        if (!body.ok) {
          showProblem(body);
          return;
        }
        const next: BpSafety = {
          needsRedFlag: body.needsRedFlag === true,
          needsDoctorKnows: body.needsDoctorKnows === true,
          redFlagMessage: typeof body.redFlagMessage === "string" ? body.redFlagMessage : null,
          redFlagConfirm: typeof body.redFlagConfirm === "string" ? body.redFlagConfirm : null,
          doctorKnowsMessage: typeof body.doctorKnowsMessage === "string" ? body.doctorKnowsMessage : null,
          doctorKnowsConfirm: typeof body.doctorKnowsConfirm === "string" ? body.doctorKnowsConfirm : null,
          reviewLabel: typeof body.reviewLabel === "string" ? body.reviewLabel : reviewLabel,
        };
        setBpSafety(next);
        if (next.needsRedFlag && !seenDoctor) {
          setError("Confirm a doctor has seen you about this blood pressure, then sign up again.");
          return;
        }
        if (next.needsDoctorKnows && !doctorKnows) {
          setError("Confirm your doctor knows about this blood pressure, then sign up again.");
          return;
        }
        if (body.daysAccepted !== true) {
          for (const day of readyDays) {
            const when = noonInLosAngeles(day.date);
            const saved = await post("/api/missions/readings", {
              readings: [
                { metric: "systolic", value: Number(day.systolic), unit: "mmhg", measured_at: when },
                { metric: "diastolic", value: Number(day.diastolic), unit: "mmhg", measured_at: when },
              ],
              confirmUnusual: true,
              keepPrivate,
            });
            if (!saved.ok) {
              showProblem(saved);
              return;
            }
          }
        }
      }

      const saved = [...entered];
      for (const condition of chosen) {
        if (saved.some((item) => item.condition === condition)) continue;
        const personalGoal = condition === "blood_pressure" ? bpGoal : lipidGoal;
        const body = await post("/api/seasons/register", {
          ...(condition === "blood_pressure" ? bpPayload : lipidPayload),
          meds: seasonMedKinds(chosenMeds),
          personalGoal,
          missionIds,
          condition,
          seenDoctor,
          doctorKnows,
          acknowledgeHigh: acknowledge,
          keepPrivate,
        });
        const bibNumber = typeof body.bibNumber === "number" ? body.bibNumber : Number(body.bibNumber);
        if (body.privacySaved === false) {
          setError(
            typeof body.message === "string" && body.message
              ? body.message
              : "You are entered, but you are still on the public board. Leave the season and sign up again after the privacy update is in place.",
          );
          return;
        }
        if (!body.ok || !Number.isInteger(bibNumber)) {
          setEntered(saved);
          showProblem(body);
          return;
        }
        if (condition === "cholesterol" && body.alreadyRegistered !== true && body.panelAccepted !== true) {
          const extras = lipidPanel().filter((row) => row.metric !== marker && row.metric !== "triglycerides");
          if (extras.length > 0) {
            const logged = await post("/api/missions/readings", {
              readings: extras.map((row) => ({
                metric: row.metric,
                value: Number(row.value),
                unit: row.unit,
                measured_at: labMeasuredAt(measuredOn),
              })),
              confirmUnusual: true,
              keepPrivate,
            });
            if (!logged.ok) {
              setLogNote(
                typeof logged.message === "string" && logged.message
                  ? logged.message
                  : "You are entered. The rest of this lab did not save on your log. Add those numbers from your readings log for the same date.",
              );
            }
          }
        }
        saved.push({ condition, bibNumber, rankable: body.rankable !== false, emailed: body.emailed === true });
      }
      setEntered(saved);
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  const draftLabel = lipidSafety?.reviewLabel ?? bpSafety?.reviewLabel ?? reviewLabel ?? DRAFT_REVIEW_LABEL;
  const showDraft = errorCode === "ldl_range" || errorCode === "tg_range" || errorCode === "bp_range" || errorCode === "not_configured";

  if (entered.length > 0 && entered.length === chosen.length) {
    return (
      <div className="stack">
        <h1 className="page-title">You are entered</h1>
        {entered.map((item) => (
          <p key={item.condition} className="season-flair">
            {seasonFlair(seasonName, item.bibNumber)} · {CONDITION_LABEL[item.condition]}
          </p>
        ))}
        {entered.some((item) => item.condition === "cholesterol") ? (
          <p className={logNote ? "form-error" : undefined}>
            {logNote ??
              "Your cholesterol lab is on your log for that date, and each number shows on your dashboard."}
          </p>
        ) : null}
        {entered.some((item) => item.condition === "cholesterol" && !item.rankable) && lipidSafety?.directMessage ? (
          <>
            <p>{lipidSafety.directMessage}</p>
            <DraftNote label={draftLabel} />
          </>
        ) : null}
        <p>
          {keepPrivate
            ? "You stay off this season's board. Your readings, goal, and medications stay visible only to you."
            : "Other people in this season can see your username, bib number, finish line, and percent change. Your readings, goal, and medications stay visible only to you."}
        </p>
        <p>
          {entered.some((item) => item.emailed)
            ? "We emailed you your dates. We will email again when each window opens."
            : "Your dates are on your season page."}
        </p>
        <Link className="btn-primary btn-block" href={`/seasons/${slug}`}>
          Open your season
        </Link>
      </div>
    );
  }

  return (
    <form
      className="stack season-signup-form"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <header className="stack">
        <h1 className="page-title">Join {seasonName}</h1>
        <p>
          One 12-week season. You compete with people who started near your number. After your starting numbers, you
          pick a finish line or write your own.
        </p>
        <p>
          Season entry is public by default. Other people in this season can see your username, bib number, finish
          line, and percent change. Your readings, goal, and medications stay visible only to you.
        </p>
      </header>

      <section className="card stack">
        <h2>What you&apos;re working on</h2>
        <label className="season-check">
          <input
            type="checkbox"
            checked={wantsBp || alreadyEntered.includes("blood_pressure")}
            disabled={alreadyEntered.includes("blood_pressure")}
            onChange={() => toggleCondition("blood_pressure")}
          />
          <span>Blood pressure{alreadyEntered.includes("blood_pressure") ? ". Already entered." : ""}</span>
        </label>
        <label className="season-check">
          <input
            type="checkbox"
            checked={wantsCholesterol || alreadyEntered.includes("cholesterol")}
            disabled={alreadyEntered.includes("cholesterol") || !lipidOpen}
            onChange={() => toggleCondition("cholesterol")}
          />
          <span>
            Cholesterol
            {alreadyEntered.includes("cholesterol")
              ? ". Already entered."
              : lipidOpen
                ? ""
                : ". The starting lab window is not open yet."}
          </span>
        </label>
      </section>

      {wantsCholesterol ? (
        <section className="card stack">
          <h2>Starting cholesterol</h2>
          <p>
            Use a lab from {earliest ? formatSeasonDate(earliest) : ""} through {latest ? formatSeasonDate(latest) : ""}.
            Enter total cholesterol, LDL, HDL, triglycerides, and ApoB from that report. This season ranks on LDL or
            ApoB, and the finish lab uses that same test. Every number you enter is saved on your log for this date and
            shows on your dashboard. Retest window: {formatSeasonDate(retestWindow.start)} to{" "}
            {formatSeasonDate(retestWindow.end)}.
          </p>
          <div className="split-fields">
            <label>
              Date measured
              <input
                className="field font-normal"
                type="date"
                min={earliest ?? undefined}
                max={latest ?? undefined}
                value={measuredOn}
                onChange={(event) => setMeasuredOn(event.target.value)}
              />
            </label>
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
          </div>
          <label>
            Unit for total cholesterol, LDL, HDL, and triglycerides
            <select
              className="field font-normal"
              value={unit}
              onChange={(event) => {
                setUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl");
                setLipidSafety(null);
                setAcknowledge(false);
              }}
            >
              <option value="mg_dl">mg/dL</option>
              <option value="mmol_l">mmol/L</option>
            </select>
          </label>
          <div className="choice-row" role="radiogroup" aria-label="Which number this season ranks">
            <label className="season-check">
              <input
                type="radio"
                name="marker"
                checked={marker === "ldl"}
                onChange={() => {
                  setMarker("ldl");
                  setLipidGoalChoice("");
                  setLipidSafety(null);
                  setAcknowledge(false);
                }}
              />
              <span>Rank on LDL</span>
            </label>
            <label className="season-check">
              <input
                type="radio"
                name="marker"
                checked={marker === "apob"}
                onChange={() => {
                  setMarker("apob");
                  setLipidGoalChoice("");
                  setLipidSafety(null);
                  setAcknowledge(false);
                }}
              />
              <span>Rank on ApoB</span>
            </label>
          </div>
          <div className="lipid-fields">
            <LipidNumber label="Total cholesterol" value={totalCholesterol} onChange={setTotalCholesterol} onEdit={clearLipidCheck} />
            <LipidNumber label={marker === "ldl" ? "LDL, required" : "LDL"} value={ldl} onChange={setLdl} onEdit={clearLipidCheck} />
            <LipidNumber label="HDL" value={hdl} onChange={setHdl} onEdit={clearLipidCheck} />
            <LipidNumber label="Triglycerides" value={triglycerides} onChange={setTriglycerides} onEdit={clearLipidCheck} />
            <LipidNumber label={marker === "apob" ? "ApoB, required (mg/dL)" : "ApoB (mg/dL)"} value={apob} onChange={setApob} onEdit={clearLipidCheck} />
          </div>
          {ldl.trim() ? (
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
          ) : null}
          {lipidSafety?.needsAcknowledgement ? (
            <div className="stack">
              <p>{lipidSafety.ackMessage}</p>
              <DraftNote label={draftLabel} />
              <label className="season-check">
                <input type="checkbox" checked={acknowledge} onChange={(event) => setAcknowledge(event.target.checked)} />
                <span>I have read this</span>
              </label>
            </div>
          ) : null}
          {lipidSafety?.directMessage ? <p>{lipidSafety.directMessage}</p> : null}
        </section>
      ) : null}

      {wantsBp ? (
        <section className="card stack">
          <h2>Starting 3-day average BP.</h2>
          <p>
            Take your blood pressure for at least {bpMinDays} days using <BpTechniqueButton />.
          </p>
          <p>
            Input your baseline numbers below between <strong>{formatSeasonDate(bpWeek.start)}</strong> and{" "}
            <strong>{formatSeasonDate(bpWeek.end)}</strong>, on at least {bpMinDays} different days. This will be your
            starting point.
          </p>
          {!windowOpen ? (
            <p>You can fill these in starting {formatSeasonDate(bpWeek.start)}. Blood pressure sign-up waits for that week.</p>
          ) : null}
          <ol className="bp-days">
            {bpDays.map((day, index) => (
              <li key={day.id} className="bp-day">
                <label className="bp-day-date">
                  Day {index + 1} date
                  <input
                    className="field font-normal"
                    type="date"
                    min={bpWeek.start}
                    max={today >= bpWeek.start && today < bpWeek.end ? today : bpWeek.end}
                    value={day.date}
                    onChange={(event) => updateBpDay(day.id, { date: event.target.value })}
                  />
                </label>
                <label>
                  Top number
                  <input
                    className="field font-normal"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label={`Day ${index + 1} top number`}
                    value={day.systolic}
                    onChange={(event) => updateBpDay(day.id, { systolic: event.target.value })}
                  />
                </label>
                <label>
                  Bottom number
                  <input
                    className="field font-normal"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label={`Day ${index + 1} bottom number`}
                    value={day.diastolic}
                    onChange={(event) => updateBpDay(day.id, { diastolic: event.target.value })}
                  />
                </label>
                {bpDays.length > bpMinDays ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setBpDays((current) => current.filter((item) => item.id !== day.id))}
                  >
                    Remove day {index + 1}
                  </button>
                ) : null}
              </li>
            ))}
          </ol>
          {bpDays.length < inclusiveDays(bpWeek.start, bpWeek.end) ? (
            <button type="button" className="btn-secondary" onClick={() => setBpDays((current) => [...current, blankBpDay()])}>
              Add another day
            </button>
          ) : null}
          {(() => {
            const rows = filledBpDays();
            if (rows.length < bpMinDays || bpProblem()) return null;
            const sys = Math.round(rows.reduce((sum, day) => sum + Number(day.systolic), 0) / rows.length);
            const dia = Math.round(rows.reduce((sum, day) => sum + Number(day.diastolic), 0) / rows.length);
            return (
              <p>
                Starting average from these days: <strong>{sys}/{dia}</strong>. Other home readings you log in this same
                week are included too.
              </p>
            );
          })()}
          <p>
            Your final number is the same kind of average from <strong>{formatSeasonDate(bpFinalWeek.start)}</strong> to{" "}
            <strong>{formatSeasonDate(bpFinalWeek.end)}</strong>.
          </p>
          {bpSafety?.needsRedFlag ? (
            <div className="stack">
              <p>{bpSafety.redFlagMessage}</p>
              <DraftNote label={draftLabel} />
              <label className="season-check">
                <input type="checkbox" checked={seenDoctor} onChange={(event) => setSeenDoctor(event.target.checked)} />
                <span>{bpSafety.redFlagConfirm ?? "A doctor has seen me about this blood pressure."}</span>
              </label>
            </div>
          ) : null}
          {bpSafety?.needsDoctorKnows ? (
            <div className="stack">
              <p>{bpSafety.doctorKnowsMessage}</p>
              <DraftNote label={draftLabel} />
              <label className="season-check">
                <input type="checkbox" checked={doctorKnows} onChange={(event) => setDoctorKnows(event.target.checked)} />
                <span>{bpSafety.doctorKnowsConfirm ?? "My doctor knows about my blood pressure."}</span>
              </label>
            </div>
          ) : null}
        </section>
      ) : null}

      {wantsBp || wantsCholesterol ? (
        <section className="card stack">
          <h2>Your goal</h2>
          <p>This is separate from your starting numbers. Only you can see it.</p>
          {wantsBp ? (
            <fieldset className="stack">
              <legend>Blood pressure goal</legend>
              {bpTargets.map((target) => (
                <label key={target.id} className="season-check">
                  <input
                    type="radio"
                    name="bp-goal"
                    checked={bpGoalChoice === target.id}
                    onChange={() => setBpGoalChoice(target.id)}
                  />
                  <span>{target.label}</span>
                </label>
              ))}
              <label className="season-check">
                <input
                  type="radio"
                  name="bp-goal"
                  checked={bpGoalChoice === "custom"}
                  onChange={() => setBpGoalChoice("custom")}
                />
                <span>My own goal</span>
              </label>
              {bpGoalChoice === "custom" ? (
                <label>
                  Write your blood pressure goal
                  <input
                    className="field font-normal"
                    value={bpCustomGoal}
                    maxLength={280}
                    placeholder="Under 125/75"
                    onChange={(event) => setBpCustomGoal(event.target.value)}
                  />
                </label>
              ) : null}
            </fieldset>
          ) : null}
          {wantsCholesterol ? (
            <fieldset className="stack">
              <legend>{markerLabel} goal</legend>
              {lipidTargets.map((target) => (
                <label key={target.id} className="season-check">
                  <input
                    type="radio"
                    name="lipid-goal"
                    checked={lipidGoalChoice === target.id}
                    onChange={() => setLipidGoalChoice(target.id)}
                  />
                  <span>{target.label}</span>
                </label>
              ))}
              <label className="season-check">
                <input
                  type="radio"
                  name="lipid-goal"
                  checked={lipidGoalChoice === "custom"}
                  onChange={() => setLipidGoalChoice("custom")}
                />
                <span>My own goal</span>
              </label>
              {lipidGoalChoice === "custom" ? (
                <label>
                  Write your {markerLabel} goal
                  <input
                    className="field font-normal"
                    value={lipidCustomGoal}
                    maxLength={280}
                    placeholder={marker === "apob" ? "Under ApoB 75" : "Under LDL 80"}
                    onChange={(event) => setLipidCustomGoal(event.target.value)}
                  />
                </label>
              ) : null}
            </fieldset>
          ) : null}
        </section>
      ) : null}

      <section className="card stack">
        <h2>Medication</h2>
        <p>Are you taking or starting any of these? Only you can see this.</p>
        <label className="search">
          <span className="sr-only">Find a medication</span>
          <input
            type="search"
            value={medQuery}
            placeholder="Find a medication"
            onChange={(event) => setMedQuery(event.target.value)}
          />
        </label>
        {seasonMedGroups.map((group) => {
          const items = seasonMeds.filter(
            (item) => item.group === group && (!medTerm || item.label.toLowerCase().includes(medTerm)),
          );
          if (items.length === 0) return null;
          return (
            <fieldset key={group} className="stack">
              <legend>{group}</legend>
              <div className="med-group">
                {items.map((item) => (
                  <label key={item.id} className="season-check">
                    <input type="checkbox" checked={chosenMeds.includes(item.id)} onChange={() => toggleMed(item.id)} />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </section>

      <section className="card stack">
        <h2>Starting challenges</h2>
        <p>{missionNote ?? "Optional. These are the challenges you plan to use this season. You can change them later."}</p>
        {chosen.length === 0 ? <p>Choose blood pressure, cholesterol, or both to see matching challenges.</p> : null}
        {chosen.length > 0 && missions.length > 0 ? (
          <label className="search">
            <span className="sr-only">Search challenges</span>
            <input
              type="search"
              value={missionQuery}
              placeholder="Search challenges"
              onChange={(event) => setMissionQuery(event.target.value)}
            />
          </label>
        ) : null}
        {chosen.length > 0 ? (
          <ul className="season-challenge-list">
            {listedMissions.map((mission) => {
              const photo = challengePhoto(mission.slug);
              const selected = missionIds.includes(mission.id);
              return (
                <li key={mission.id} className={selected ? "is-selected" : undefined}>
                  <label className="season-challenge">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() =>
                        setMissionIds((current) =>
                          current.includes(mission.id) ? current.filter((id) => id !== mission.id) : [...current, mission.id],
                        )
                      }
                    />
                    {photo ? (
                      <Photo className="season-challenge-photo" src={photo.src} alt="" />
                    ) : (
                      <MissionArt slug={mission.slug} />
                    )}
                    <span>{mission.name}</span>
                  </label>
                  <Link href={`/missions/${mission.slug}`} target="_blank" rel="noreferrer" aria-label={`Details for ${mission.name}`}>
                    Details
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}
        {chosen.length > 0 && listedMissions.length === 0 ? <p>No challenges match that search.</p> : null}
      </section>

      <section className="card stack">
        <h2>Who can see this</h2>
        <p>
          {keepPrivate
            ? "You will not appear on this season's board. Your readings stay visible only to you."
            : "Leave this unchecked and your season entry stays public. Check it only if you want to stay off the board."}
        </p>
        <KeepReadingsPrivate checked={keepPrivate} onChange={setKeepPrivate} />
      </section>

      <button className="btn-primary btn-block" type="submit" disabled={pending || chosen.length === 0}>
        {pending ? "Saving…" : "Sign up"}
      </button>
      {error ? (
        <div className="stack" role="alert">
          <p className="form-error">{error}</p>
          {showDraft ? <DraftNote label={draftLabel} /> : null}
        </div>
      ) : null}
    </form>
  );
}
