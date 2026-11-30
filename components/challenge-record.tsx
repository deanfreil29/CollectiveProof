"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { calendarDay } from "@/lib/missions/progress";
import { unitLabel } from "@/lib/readings/history";

type Reading = {
  id: string;
  metric: string;
  value: number | string;
  unit: string;
  measured_at: string;
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function ChallengeRecord({
  readings,
  startedAt,
  duration,
  logDates,
  target,
  update,
}: {
  readings: Reading[];
  startedAt: string;
  duration: number;
  logDates: string[];
  target: string;
  update?: ReactNode;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const startKey = calendarDay(startedAt);
  const todayKey = calendarDay(new Date());
  const confirmed = new Set(logDates.map((date) => calendarDay(date)));
  const groups = groupByMoment(readings);
  const pressure = target === "blood_pressure";
  const summary = pressure ? pressureSummary(readings, todayKey) : lipidSummary(readings, todayKey);

  async function remove(ids: string[], key: string) {
    setPending(key);
    setMessage("");

    try {
      const response = await fetch("/api/missions/readings", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setConfirming(null);
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="protocol-card readings-stage">
      <div className="record-head">
        <h2>
          <PulseIcon /> My readings
        </h2>
        <div className="record-tools">
          {summary ? <span className="record-summary">{summary}</span> : null}
          {update}
        </div>
      </div>
      <Trajectory
        readings={readings}
        startKey={startKey}
        todayKey={todayKey}
        duration={duration}
        pressure={pressure}
      />
      {message ? <p className="form-error">{message}</p> : null}
      {groups.length === 0 ? <p className="record-empty">No numbers logged for this challenge yet.</p> : null}
      {groups.length > 0 ? (
        <div className="history-table-wrap">
          <table className="history-table record-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Day</th>
                <th scope="col">{pressure ? "Blood pressure" : "Numbers"}</th>
                <th scope="col">Done</th>
                <th scope="col">
                  <span className="sr-only">Delete</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => {
                const day = dayNumber(startKey, calendarDay(group.measuredAt));
                const done = confirmed.has(calendarDay(group.measuredAt));

                return (
                  <tr key={group.key}>
                    <td>{dateFormat.format(new Date(group.measuredAt))}</td>
                    <td>{day >= 1 && day <= duration ? `Day ${day}` : "—"}</td>
                    <td>{group.label}</td>
                    <td>{done ? <span className="verified-pill">Verified</span> : "—"}</td>
                    <td>
                      {confirming === group.key ? (
                        <span className="reading-delete-confirm">
                          <button
                            type="button"
                            className="reading-delete"
                            disabled={pending === group.key}
                            onClick={() => void remove(group.ids, group.key)}
                          >
                            {pending === group.key ? "Deleting…" : "Delete"}
                          </button>
                          <button type="button" className="reading-keep" onClick={() => setConfirming(null)}>
                            Keep
                          </button>
                        </span>
                      ) : (
                        <button type="button" className="reading-delete" onClick={() => setConfirming(group.key)}>
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

function Trajectory({
  readings,
  startKey,
  todayKey,
  duration,
  pressure,
}: {
  readings: Reading[];
  startKey: string;
  todayKey: string;
  duration: number;
  pressure: boolean;
}) {
  const series = pressure
    ? [
        { metric: "systolic", name: "Systolic", color: "#5f6b58" },
        { metric: "diastolic", name: "Diastolic", color: "#b85c38" },
      ]
    : [
        { metric: "ldl", name: "LDL", color: "#5f6b58" },
        { metric: "hdl", name: "HDL", color: "#7f8c78" },
        { metric: "triglycerides", name: "Triglycerides", color: "#b85c38" },
        { metric: "total_cholesterol", name: "Total", color: "#3e3a36" },
      ];
  const plotted = series
    .map((item) => ({
      ...item,
      points: pointsFor(readings, item.metric, startKey, duration),
    }))
    .filter((item) => item.points.length > 0);

  if (plotted.length === 0) {
    return null;
  }

  const width = 720;
  const height = 240;
  const pad = { left: 42, right: 16, top: 18, bottom: 36 };
  const values = plotted.flatMap((item) => item.points.map((point) => point.value));
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = Math.max(high - low, 8);
  const min = low - span * 0.15;
  const max = high + span * 0.15;
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const today = dayNumber(startKey, todayKey);

  function xFor(day: number) {
    if (duration <= 1) {
      return pad.left + plotWidth / 2;
    }

    return pad.left + ((day - 1) / (duration - 1)) * plotWidth;
  }

  function yFor(value: number) {
    return pad.top + (1 - (value - min) / (max - min)) * plotHeight;
  }

  const primary = plotted[0];
  const area =
    primary.points.length > 1
      ? `${primary.points
          .map((point, index) => `${index === 0 ? "M" : "L"}${xFor(point.day).toFixed(1)} ${yFor(point.value).toFixed(1)}`)
          .join(" ")} L${xFor(primary.points[primary.points.length - 1].day).toFixed(1)} ${yFor(min).toFixed(1)} L${xFor(primary.points[0].day).toFixed(1)} ${yFor(min).toFixed(1)} Z`
      : "";

  return (
    <figure className="trajectory">
      <figcaption>
        <span>{pressure ? "Blood pressure" : "Cholesterol"}</span>
        <ul className="chart-legend">
          {plotted.map((item) => (
            <li key={item.metric}>
              <span style={{ background: item.color }} />
              {item.name}
            </li>
          ))}
        </ul>
      </figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={pressure ? "Blood pressure over the challenge" : "Cholesterol over the challenge"}>
        {[0, 1, 2].map((tick) => {
          const y = pad.top + (tick / 2) * plotHeight;
          const value = max - ((max - min) * tick) / 2;

          return (
            <g key={tick}>
              <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#e7e2da" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fill="#8a8681" fontSize="12">
                {Math.round(value)}
              </text>
            </g>
          );
        })}
        {area ? <path d={area} fill="rgba(95, 107, 88, 0.14)" stroke="none" /> : null}
        {plotted.map((item) => (
          <g key={item.metric}>
            {item.points.length > 1 ? (
              <polyline
                points={item.points.map((point) => `${xFor(point.day).toFixed(1)},${yFor(point.value).toFixed(1)}`).join(" ")}
                fill="none"
                stroke={item.color}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null}
            {item.points.map((point) => (
              <circle key={`${item.metric}-${point.day}`} cx={xFor(point.day)} cy={yFor(point.value)} r="3.5" fill={item.color} />
            ))}
          </g>
        ))}
        {today >= 1 && today <= duration ? (
          <line x1={xFor(today)} x2={xFor(today)} y1={pad.top} y2={pad.top + plotHeight} stroke="#d9d3cb" strokeDasharray="4 4" />
        ) : null}
        <text x={xFor(1)} y={height - 10} fill="#8a8681" fontSize="12">
          Day 1
        </text>
        {today > 1 && today < duration && xFor(today) - xFor(1) > 120 && xFor(duration) - xFor(today) > 90 ? (
          <text x={xFor(today)} y={height - 10} textAnchor="middle" fill="#5e5a56" fontSize="12">
            Day {today} (Today)
          </text>
        ) : null}
        {duration > 1 ? (
          <text x={xFor(duration)} y={height - 10} textAnchor="end" fill="#8a8681" fontSize="12">
            Day {duration}
          </text>
        ) : null}
      </svg>
    </figure>
  );
}

function pointsFor(readings: Reading[], metric: string, startKey: string, duration: number) {
  const byDay = new Map<number, { day: number; time: number; value: number }>();

  for (const row of readings) {
    if (row.metric !== metric) {
      continue;
    }

    const value = Number(row.value);
    const time = Date.parse(row.measured_at);
    const day = dayNumber(startKey, calendarDay(row.measured_at));

    if (!Number.isFinite(value) || !Number.isFinite(time) || day < 1 || day > duration) {
      continue;
    }

    const current = byDay.get(day);

    if (!current || time >= current.time) {
      byDay.set(day, { day, time, value });
    }
  }

  return [...byDay.values()].sort((a, b) => a.day - b.day);
}

function groupByMoment(readings: Reading[]) {
  const groups = new Map<string, Reading[]>();

  for (const row of readings) {
    const rows = groups.get(row.measured_at) ?? [];
    rows.push(row);
    groups.set(row.measured_at, rows);
  }

  return [...groups.entries()]
    .map(([measuredAt, rows]) => ({
      key: rows
        .map((row) => row.id)
        .sort()
        .join("-"),
      ids: rows.map((row) => row.id),
      measuredAt,
      label: readingLabel(rows),
    }))
    .sort((a, b) => Date.parse(b.measuredAt) - Date.parse(a.measuredAt));
}

function readingLabel(rows: Reading[]) {
  const systolic = rows.find((row) => row.metric === "systolic");
  const diastolic = rows.find((row) => row.metric === "diastolic");

  if (systolic && diastolic) {
    return `${shown(systolic.value)} / ${shown(diastolic.value)}`;
  }

  return rows
    .map((row) => `${labelFor(row.metric)} ${shown(row.value)} ${unitLabel(row.unit)}`)
    .join(" · ");
}

function pressureSummary(readings: Reading[], todayKey: string) {
  const recent = averagePair(readings, todayKey, 0, 7);

  if (!recent) {
    return null;
  }

  const first = firstPair(readings);
  const firstAge = first ? dayNumber(calendarDay(first.measuredAt), todayKey) - 1 : 0;
  const delta = first && firstAge >= 7 ? Math.round(recent.systolic - first.systolic) : 0;
  const change = delta === 0 ? "" : ` (${delta > 0 ? "+" : "−"}${Math.abs(delta)} mmHg vs first reading)`;
  return `7-day avg ${shown(recent.systolic)}/${shown(recent.diastolic)} mmHg${change}`;
}

function lipidSummary(readings: Reading[], todayKey: string) {
  const recent = averageMetric(readings, "ldl", todayKey, 7);

  if (recent === null) {
    return null;
  }

  return `7-day avg LDL ${shown(recent)}`;
}

function averagePair(readings: Reading[], todayKey: string, startAge: number, endAge: number) {
  const systolic = valuesInWindow(readings, "systolic", todayKey, startAge, endAge);
  const diastolic = valuesInWindow(readings, "diastolic", todayKey, startAge, endAge);

  if (systolic.length < 2 || diastolic.length < 2) {
    return null;
  }

  return {
    systolic: mean(systolic),
    diastolic: mean(diastolic),
  };
}

function firstPair(readings: Reading[]) {
  return pairAt(readings, [...new Set(readings.map((row) => row.measured_at))].sort()[0]);
}

function pairAt(readings: Reading[], measuredAt: string | undefined) {
  if (!measuredAt) {
    return null;
  }

  const rows = readings.filter((row) => row.measured_at === measuredAt);
  const systolic = rows.find((row) => row.metric === "systolic");
  const diastolic = rows.find((row) => row.metric === "diastolic");

  if (!systolic || !diastolic) {
    return null;
  }

  return {
    measuredAt,
    systolic: Number(systolic.value),
    diastolic: Number(diastolic.value),
  };
}

function averageMetric(readings: Reading[], metric: string, todayKey: string, days: number) {
  const values = valuesInWindow(readings, metric, todayKey, 0, days);
  return values.length < 2 ? null : mean(values);
}

function valuesInWindow(readings: Reading[], metric: string, todayKey: string, startAge: number, endAge: number) {
  return readings.flatMap((row) => {
    if (row.metric !== metric) {
      return [];
    }

    const age = dayNumber(calendarDay(row.measured_at), todayKey) - 1;
    const value = Number(row.value);

    if (!Number.isFinite(value) || age < startAge || age >= endAge) {
      return [];
    }

    return [value];
  });
}

function mean(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function dayNumber(startKey: string, key: string) {
  const start = Date.parse(`${startKey}T00:00:00Z`);
  const current = Date.parse(`${key}T00:00:00Z`);

  if (!Number.isFinite(start) || !Number.isFinite(current)) {
    return 0;
  }

  return Math.round((current - start) / 86400000) + 1;
}

function shown(value: number | string) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return String(value);
  }

  const rounded = Math.round(number);
  return Math.abs(number - rounded) < 0.05 ? String(rounded) : number.toFixed(1);
}

function labelFor(metric: string) {
  const labels: Record<string, string> = {
    ldl: "LDL",
    hdl: "HDL",
    triglycerides: "Triglycerides",
    total_cholesterol: "Total",
  };

  return labels[metric] ?? metric;
}

function PulseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12h4.2l1.7-4.4 2.6 8.2 1.8-3.8H21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
