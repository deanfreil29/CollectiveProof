import { DropletIcon, HeartIcon } from "@/components/icons";
import { LogReadingButton } from "@/components/log-reading-button";
import { ReadingHistory } from "@/components/reading-history";
import { historyLabels, unitLabel } from "@/lib/readings/history";

export type ReadingRow = {
  metric: string;
  value: number | string;
  unit: string;
  measured_at?: string;
};

function formatNumber(value: number | string | undefined) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return null;
  }

  const rounded = Math.round(number * 10) / 10;

  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function canonicalMgDl(row: ReadingRow) {
  const number = Number(row.value);

  if (!Number.isFinite(number)) {
    return null;
  }

  if (row.unit === "mmol_l") {
    const factor = row.metric === "triglycerides" ? 88.57396 : 38.66976;
    return number * factor;
  }

  return number;
}

export function readingAlerts(
  readings: ReadingRow[],
  condition: "blood_pressure" | "cholesterol",
) {
  const alerts: string[] = [];

  if (condition === "blood_pressure") {
    const systolic = Number(readings.find((row) => row.metric === "systolic")?.value);
    const diastolic = Number(readings.find((row) => row.metric === "diastolic")?.value);

    if ((Number.isFinite(systolic) && systolic >= 180) || (Number.isFinite(diastolic) && diastolic >= 120)) {
      alerts.push(
        "Rest 5 minutes and recheck. If it's still this high, contact your doctor today. If you have chest pain, shortness of breath, weakness, numbness, or trouble seeing or speaking, call 911.",
      );
    } else if (Number.isFinite(systolic) && systolic < 90) {
      alerts.push("If you feel dizzy or faint, contact your doctor.");
    }

    return alerts;
  }

  const ldl = readings.find((row) => row.metric === "ldl");
  const triglycerides = readings.find((row) => row.metric === "triglycerides");
  const ldlMg = ldl ? canonicalMgDl(ldl) : null;
  const triglyceridesMg = triglycerides ? canonicalMgDl(triglycerides) : null;

  if (ldlMg !== null && ldlMg >= 190) {
    alerts.push("This level needs a doctor's evaluation. It can run in families.");
  }

  if (triglyceridesMg !== null && triglyceridesMg >= 500) {
    alerts.push("See your doctor soon. Very high triglycerides can inflame the pancreas.");
  }

  return alerts;
}

function ageInDays(row: ReadingRow, now: number) {
  if (!row.measured_at) {
    return null;
  }

  const time = new Date(row.measured_at).getTime();

  if (!Number.isFinite(time)) {
    return null;
  }

  return (now - time) / 86400000;
}

function averageInWindow(readings: ReadingRow[], metric: string, start: number, end: number, now: number) {
  const values = readings.flatMap((row) => {
    if (row.metric !== metric) {
      return [];
    }

    const age = ageInDays(row, now);
    const value = Number(row.value);

    if (age === null || age < start || age >= end || !Number.isFinite(value)) {
      return [];
    }

    return [value];
  });

  if (values.length < 2) {
    return null;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function changeLine(recent: number | null, previous: number | null, label: string) {
  if (recent === null || previous === null || previous === 0) {
    return null;
  }

  const percent = ((recent - previous) / Math.abs(previous)) * 100;
  const rounded = Math.round(percent * 10) / 10;
  const text = `${rounded > 0 ? "+" : rounded < 0 ? "−" : ""}${Math.abs(rounded).toFixed(1)}%`;

  return `${label} ${text}`;
}

export function NumbersCard({
  condition,
  readings,
  asOf,
  unitPreference,
  challenges,
}: {
  condition: "blood_pressure" | "cholesterol";
  readings: ReadingRow[];
  asOf: string;
  unitPreference: "mg_dl" | "mmol_l";
  challenges: { id: string; name: string; target: string }[];
}) {
  const now = new Date(asOf).getTime();
  const alerts = readingAlerts(readings, condition);
  const recentSystolic = averageInWindow(readings, "systolic", 0, 7, now);
  const recentDiastolic = averageInWindow(readings, "diastolic", 0, 7, now);
  const pastSystolic = averageInWindow(readings, "systolic", 7, 14, now);
  const pastDiastolic = averageInWindow(readings, "diastolic", 7, 14, now);
  const latestSystolic = formatNumber(readings.find((row) => row.metric === "systolic")?.value);
  const latestDiastolic = formatNumber(readings.find((row) => row.metric === "diastolic")?.value);
  const averaged = recentSystolic !== null && recentDiastolic !== null;
  const bloodPressure = averaged
    ? `${formatNumber(recentSystolic)}/${formatNumber(recentDiastolic)}`
    : latestSystolic && latestDiastolic
      ? `${latestSystolic}/${latestDiastolic}`
      : null;
  const pressureChanges = [
    changeLine(recentSystolic, pastSystolic, "Systolic"),
    changeLine(recentDiastolic, pastDiastolic, "Diastolic"),
  ].filter((line): line is string => line !== null);
  const lipidMetrics = ["ldl", "hdl", "triglycerides", "total_cholesterol"] as const;
  const lipidRows = lipidMetrics.flatMap((metric) => {
    const recent = averageInWindow(readings, metric, 0, 7, now);
    const latest = latestRow(readings, metric);
    const value = recent !== null ? formatNumber(recent) : formatNumber(latest?.value);

    if (!value || !latest) {
      return [];
    }

    return [{ metric, value, unit: unitLabel(latest.unit), averaged: recent !== null }];
  });
  const pastLdl = averageInWindow(readings, "ldl", 7, 14, now);
  const recentLdl = averageInWindow(readings, "ldl", 0, 7, now);
  const ldlChange = changeLine(recentLdl, pastLdl, "LDL");
  const singleLipid = lipidRows.length === 1 ? lipidRows[0] : null;

  return (
    <section className="numbers-panel" aria-labelledby="your-numbers">
      <p className="dashboard-date">{headingDate(asOf)}</p>
      <h2 id="your-numbers" className="numbers-title">
        Your numbers
      </h2>
      <div className="stat-card">
        {condition === "blood_pressure" ? (
          <div className="stat-block">
            <p className="stat-label">
              <HeartIcon /> Blood pressure
            </p>
            {bloodPressure ? (
              <>
                <p className="stat-note">{averaged ? "7-day average" : "Latest"}</p>
                <p className="stat-value">
                  {bloodPressure} <span className="stat-note">mmHg</span>
                </p>
              </>
            ) : (
              <p className="stat-note">No reading yet</p>
            )}
            {pressureChanges.length > 0 ? (
              <p className="stat-change">
                <span>Weekly change</span>
                <strong>{pressureChanges.join(" · ")}</strong>
              </p>
            ) : null}
          </div>
        ) : (
          <div className="stat-block">
            <p className="stat-label">
              <DropletIcon /> Cholesterol
            </p>
            {lipidRows.length === 0 ? (
              <p className="stat-note">No reading yet</p>
            ) : singleLipid ? (
              <>
                <p className="stat-note">{singleLipid.averaged ? "7-day average" : "Latest"}</p>
                <p className="stat-value">
                  {singleLipid.value} <span className="stat-note">{singleLipid.unit}</span>
                </p>
                <p className="stat-note">{historyLabels[singleLipid.metric]}</p>
              </>
            ) : (
              <>
                <p className="stat-note">{lipidRows.every((row) => row.averaged) ? "7-day average" : "Latest"}</p>
                <dl className="lipid-rows">
                  {lipidRows.map((row) => (
                    <div key={row.metric} className="lipid-row">
                      <dt>{historyLabels[row.metric]}</dt>
                      <dd>
                        {row.value}{" "}
                        <span>
                          {row.unit}
                          {row.averaged && !lipidRows.every((item) => item.averaged) ? " · 7-day" : ""}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            {ldlChange ? (
              <p className="stat-change">
                <span>Weekly change</span>
                <strong>{ldlChange}</strong>
              </p>
            ) : null}
          </div>
        )}
        <ReadingHistory condition={condition} readings={readings} asOf={asOf} />
        <LogReadingButton condition={condition} unitPreference={unitPreference} challenges={challenges} />
        {alerts.map((message) => (
          <p key={message} className="alert-flag">
            {message}
          </p>
        ))}
      </div>
    </section>
  );
}

function latestRow(readings: ReadingRow[], metric: string) {
  return readings
    .filter((row) => row.metric === metric && row.measured_at)
    .sort((a, b) => Date.parse(b.measured_at ?? "") - Date.parse(a.measured_at ?? ""))[0];
}

function headingDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: "America/Los_Angeles",
    })
    .toUpperCase();
}
