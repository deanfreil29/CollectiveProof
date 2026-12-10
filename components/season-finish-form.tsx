"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { formatSeasonDate } from "@/lib/seasons/rules";

const sources = [
  { id: "lab", label: "Lab report" },
  { id: "home", label: "Home test" },
  { id: "doctor", label: "Doctor's office" },
  { id: "other", label: "Other" },
];

const numberPattern = /^[0-9]+(\.[0-9]{1,2})?$/;

export function SeasonFinishForm({
  slug,
  marker,
  earliest,
  latest,
  replacing,
}: {
  slug: string;
  marker: "ldl" | "apob";
  earliest: string;
  latest: string;
  replacing: boolean;
}) {
  const router = useRouter();
  const rankedLabel = marker === "apob" ? "ApoB" : "LDL";
  const [totalCholesterol, setTotalCholesterol] = useState("");
  const [ldl, setLdl] = useState("");
  const [hdl, setHdl] = useState("");
  const [triglycerides, setTriglycerides] = useState("");
  const [apob, setApob] = useState("");
  const [unit, setUnit] = useState<"mg_dl" | "mmol_l">("mg_dl");
  const [measuredOn, setMeasuredOn] = useState("");
  const [source, setSource] = useState("");
  const [ldlMethod, setLdlMethod] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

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

  function problem() {
    const ranked = marker === "apob" ? apob : ldl;
    if (!numberPattern.test(ranked.trim())) {
      return `Enter ${rankedLabel}. That is the number this season ranks.`;
    }
    if (!measuredOn || measuredOn < earliest || measuredOn > latest) {
      return `Enter a lab date from ${formatSeasonDate(earliest)} through ${formatSeasonDate(latest)}.`;
    }
    if (!source) return "Choose where this lab came from.";
    if (ldl.trim() && !ldlMethod) return "Choose the LDL method.";
    const fields: [string, string][] = [
      ["total cholesterol", totalCholesterol],
      ["LDL", ldl],
      ["HDL", hdl],
      ["triglycerides", triglycerides],
      ["ApoB", apob],
    ];
    for (const [name, raw] of fields) {
      if (raw.trim() && !numberPattern.test(raw.trim())) {
        return `Enter ${name} with at most two decimal places, or leave it blank.`;
      }
    }
    return null;
  }

  async function submit() {
    const local = problem();
    if (local) {
      setError(local);
      return;
    }

    setPending(true);
    setError(null);
    setNote(null);

    const panel = lipidPanel();
    try {
      const response = await fetch("/api/seasons/finish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug,
          marker,
          value: (marker === "apob" ? apob : ldl).trim(),
          unit: marker === "apob" ? "mg_dl" : unit,
          measuredOn,
          source,
          ldlMethod,
          tgValue: triglycerides.trim(),
          tgUnit: unit,
          panel,
        }),
      });
      const body = (await response.json()) as Record<string, unknown>;

      if (!body.ok) {
        setError(typeof body.message === "string" ? body.message : "Something went wrong. Try again.");
        return;
      }

      let logNote: string | null = null;
      if (body.panelAccepted !== true) {
        const extras = panel.filter((row) => row.metric !== marker && row.metric !== "triglycerides");
        if (extras.length > 0) {
          const logged = await fetch("/api/missions/readings", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              readings: extras.map((row) => ({
                metric: row.metric,
                value: Number(row.value),
                unit: row.unit,
                measured_at: labMeasuredAt(measuredOn),
              })),
              confirmUnusual: true,
              keepPrivate: false,
            }),
          });
          const loggedBody = (await logged.json()) as { ok?: boolean; message?: string };
          if (!logged.ok || !loggedBody.ok) {
            logNote =
              loggedBody.message ||
              "The ranked number is saved. The rest of this lab did not save on your log. Add those numbers from your readings log for the same date.";
          }
        }
      }

      const direct = typeof body.directMessage === "string" ? body.directMessage : "";
      setNote(
        [direct ? `Saved. ${direct}` : "Your finish lab is on your log for that date, and each number shows on your dashboard.", logNote]
          .filter(Boolean)
          .join(" "),
      );
      setTotalCholesterol("");
      setLdl("");
      setHdl("");
      setTriglycerides("");
      setApob("");
      setLdlMethod("");
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="stack season-finish"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <h3>{replacing ? "Replace your finish lab" : "Enter your finish lab"}</h3>
      <p>
        Use a lab drawn from {formatSeasonDate(earliest)} through {formatSeasonDate(latest)}. Enter total cholesterol,
        LDL, HDL, triglycerides, and ApoB from that report. This season still ranks on {rankedLabel}. Every number is
        saved on your log for this date and shows on your dashboard.
      </p>
      <div className="split-fields">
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
          onChange={(event) => setUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl")}
        >
          <option value="mg_dl">mg/dL</option>
          <option value="mmol_l">mmol/L</option>
        </select>
      </label>
      <div className="lipid-fields">
        <NumberField label="Total cholesterol" value={totalCholesterol} onChange={setTotalCholesterol} />
        <NumberField label={marker === "ldl" ? "LDL, required" : "LDL"} value={ldl} onChange={setLdl} />
        <NumberField label="HDL" value={hdl} onChange={setHdl} />
        <NumberField label="Triglycerides" value={triglycerides} onChange={setTriglycerides} />
        <NumberField
          label={marker === "apob" ? "ApoB, required (mg/dL)" : "ApoB (mg/dL)"}
          value={apob}
          onChange={setApob}
        />
      </div>
      {ldl.trim() ? (
        <label>
          LDL method
          <select className="field font-normal" value={ldlMethod} onChange={(event) => setLdlMethod(event.target.value)}>
            <option value="">Choose one</option>
            <option value="calculated">Calculated</option>
            <option value="direct">Direct</option>
          </select>
        </label>
      ) : null}
      <button className="btn-primary btn-block" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save finish lab"}
      </button>
      {note ? (
        <p role="status" className={note.startsWith("The ranked") ? "form-error" : "stat-note"}>
          {note}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="form-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label>
      {label}
      <input
        className="field font-normal"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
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
