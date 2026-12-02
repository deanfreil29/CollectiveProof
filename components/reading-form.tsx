"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { localToday } from "@/lib/missions/progress";

type Mode = "blood_pressure" | "cholesterol";

export type ShareChallenge = {
  id: string;
  name: string;
  target: string;
};

const lipidTargets = new Set(["ldl", "hdl", "triglycerides", "total_cholesterol"]);

export function ReadingForm({
  challenges = [],
  unitPreference,
  suggested,
  initialMode,
  embedded = false,
  showHeading = true,
  successCopy,
}: {
  challenges?: ShareChallenge[];
  unitPreference: "mg_dl" | "mmol_l";
  suggested?: string;
  initialMode?: Mode;
  embedded?: boolean;
  showHeading?: boolean;
  successCopy?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode ?? (suggested === "cholesterol" || (suggested && lipidTargets.has(suggested)) ? "cholesterol" : "blood_pressure"));
  const [date, setDate] = useState(localToday());
  const [time, setTime] = useState(currentTime());
  const [unit, setUnit] = useState(unitPreference);
  const [values, setValues] = useState<Record<string, string>>({});
  const [leftOut, setLeftOut] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const [flags, setFlags] = useState<string[]>([]);
  const visible = challenges.filter((challenge) => challengeFitsMode(challenge.target, mode));

  function setValue(metric: string, value: string) {
    setConfirming(false);
    setValues((current) => ({ ...current, [metric]: value }));
  }

  async function save(confirmUnusual: boolean) {
    const readings = buildReadings(mode, values, unit, date, time);

    if (typeof readings === "string") {
      setMessage(readings);
      setFlags([]);
      return;
    }

    const enrollmentIds = challenges
      .filter((challenge) => !leftOut.includes(challenge.id) && readingFitsTarget(challenge.target, readings))
      .map((challenge) => challenge.id);

    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/missions/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentIds, readings, confirmUnusual }),
      });
      const body = (await response.json()) as { ok?: boolean; code?: string; message?: string; redFlags?: string[] };

      if (body.code === "needs_confirmation") {
        setConfirming(true);
        setMessage(body.message || "Are you sure?");
        return;
      }

      if (!response.ok || !body.ok) {
        setFlags([]);
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setConfirming(false);
      setValues({});
      setFlags(body.redFlags ?? []);
      setMessage(
        body.message ||
          (body.redFlags?.length
            ? ""
            : successCopy || "Saved. That reading is on your record for challenges and seasons."),
      );
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className={embedded ? "stack reading-form reading-form-embedded" : "card stack reading-form"}
      onSubmit={(event) => {
        event.preventDefault();
        void save(confirming);
      }}
    >
      <div className="reading-form-head">
        {showHeading ? <h2>Log numbers</h2> : null}
        <div className="pill-row" role="group" aria-label="What are you logging?">
        <button type="button" className="pill" aria-pressed={mode === "blood_pressure"} onClick={() => setMode("blood_pressure")}>
          Blood pressure
        </button>
        <button type="button" className="pill" aria-pressed={mode === "cholesterol"} onClick={() => setMode("cholesterol")}>
          Cholesterol
        </button>
        </div>
      </div>
      <div className="split-fields reading-when">
        <label>
          Date
          <input className="field" type="date" max={localToday()} value={date} onChange={(event) => setDate(event.target.value)} required />
        </label>
        <label>
          Time
          <input className="field" type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
        </label>
      </div>
      {mode === "blood_pressure" ? (
        <fieldset className="bp-entry">
          <legend>Blood pressure <span>mmHg</span></legend>
          <div className="bp-pair">
            <label>
              <span>SBP</span>
              <input
                className="field"
                inputMode="decimal"
                aria-label="Systolic blood pressure"
                value={values.systolic ?? ""}
                onChange={(event) => setValue("systolic", event.target.value)}
              />
            </label>
            <span className="bp-slash" aria-hidden="true">/</span>
            <label>
              <span>DBP</span>
              <input
                className="field"
                inputMode="decimal"
                aria-label="Diastolic blood pressure"
                value={values.diastolic ?? ""}
                onChange={(event) => setValue("diastolic", event.target.value)}
              />
            </label>
          </div>
        </fieldset>
      ) : null}
      {mode === "cholesterol" ? (
        <>
          <label className="unit-field">
            Unit
            <select className="field" value={unit} onChange={(event) => setUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl")}>
              <option value="mg_dl">mg/dL</option>
              <option value="mmol_l">mmol/L</option>
            </select>
          </label>
          <div className="lipid-fields">
            <NumberField label="LDL" metric="ldl" value={values.ldl ?? ""} onChange={setValue} />
            <NumberField label="HDL" metric="hdl" value={values.hdl ?? ""} onChange={setValue} />
            <NumberField label="Triglycerides" metric="triglycerides" value={values.triglycerides ?? ""} onChange={setValue} />
            <NumberField label="Total cholesterol" metric="total_cholesterol" value={values.total_cholesterol ?? ""} onChange={setValue} />
          </div>
        </>
      ) : null}
      {visible.length > 0 ? (
        <div className="reading-share">
          <p className="reading-share-title">Share with a challenge</p>
          <p>Checked challenges get the matching number. Uncheck one to leave it out.</p>
          <div className="share-reading-options" role="group" aria-label="Share with a challenge">
            {visible.map((challenge) => (
              <label key={challenge.id} className="check-row">
                <input
                  type="checkbox"
                  checked={!leftOut.includes(challenge.id)}
                  onChange={() =>
                    setLeftOut((current) =>
                      current.includes(challenge.id)
                        ? current.filter((id) => id !== challenge.id)
                        : [...current, challenge.id],
                    )
                  }
                />
                <span>{challenge.name}</span>
              </label>
            ))}
          </div>
        </div>
      ) : (
        <p className="stat-note">No active challenges use these numbers. This stays on your log.</p>
      )}
      {message ? (
        <p className={confirming || message.startsWith("Saved") ? "stat-note" : "form-error"}>{message}</p>
      ) : null}
      {flags.map((flag) => (
        <p key={flag} className="alert-flag">
          {flag}
        </p>
      ))}
      <button className="btn-primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : confirming ? "Yes, save this number" : "Save numbers"}
      </button>
    </form>
  );
}

function NumberField({
  label,
  metric,
  value,
  onChange,
}: {
  label: string;
  metric: string;
  value: string;
  onChange: (metric: string, value: string) => void;
}) {
  return (
    <label>
      {label}
      <input
        className="field"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(metric, event.target.value)}
      />
    </label>
  );
}

function challengeFitsMode(target: string, mode: Mode) {
  if (mode === "blood_pressure") {
    return target === "blood_pressure";
  }

  return lipidTargets.has(target);
}

function readingFitsTarget(
  target: string,
  readings: { metric: string; value: number; unit: string; measured_at: string }[],
) {
  const metrics = new Set(readings.map((reading) => reading.metric));

  if (target === "blood_pressure") {
    return metrics.has("systolic") || metrics.has("diastolic");
  }

  return metrics.has(target);
}

function currentTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function measuredAt(date: string, time: string) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(year, (month || 1) - 1, day || 1, hour || 0, minute || 0).toISOString();
}

function buildReadings(
  mode: Mode,
  values: Record<string, string>,
  unit: "mg_dl" | "mmol_l",
  date: string,
  time: string,
) {
  const when = measuredAt(date, time);
  const readings: { metric: string; value: number; unit: string; measured_at: string }[] = [];

  function add(metric: string, raw: string | undefined, readingUnit: string) {
    if (!raw || !raw.trim()) {
      return;
    }

    const value = Number(raw);

    if (!Number.isFinite(value)) {
      throw new Error("Enter a number for each reading.");
    }

    readings.push({ metric, value, unit: readingUnit, measured_at: when });
  }

  try {
    if (mode === "blood_pressure") {
      const top = values.systolic?.trim();
      const bottom = values.diastolic?.trim();

      if (!top && !bottom) {
        return "Enter the top and bottom numbers.";
      }

      if (!top || !bottom) {
        return "Enter both the top and bottom blood pressure numbers.";
      }

      add("systolic", top, "mmhg");
      add("diastolic", bottom, "mmhg");
    } else if (mode === "cholesterol") {
      add("ldl", values.ldl, unit);
      add("hdl", values.hdl, unit);
      add("triglycerides", values.triglycerides, unit);
      add("total_cholesterol", values.total_cholesterol, unit);

      if (readings.length === 0) {
        return "Enter at least one cholesterol number.";
      }
    }
  } catch (error) {
    return error instanceof Error ? error.message : "Enter a number for each reading.";
  }

  return readings;
}
