"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  chartScale,
  historyEntries,
  historyLabels,
  historyMetrics,
  historyShortLabels,
  plottedChange,
  seriesPoints,
  unitLabel,
  type HistoryCondition,
  type HistoryReading,
} from "@/lib/readings/history";
import { pressureSummary } from "@/lib/readings/summary";

const seriesColors: Record<string, string> = {
  systolic: "#5f6b58",
  diastolic: "#b85c38",
  ldl: "#5f6b58",
  hdl: "#7f8c78",
  triglycerides: "#b85c38",
  total_cholesterol: "#3e3a36",
  apob: "#6b5876",
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  hour: "numeric",
  minute: "2-digit",
});

export function ReadingHistory({
  condition,
  readings,
  asOf,
}: {
  condition: HistoryCondition;
  readings: HistoryReading[];
  asOf: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const entries = historyEntries(readings, condition);
  const ldlScale = chartScale(
    entries.filter((entry) => entry.values.ldl),
    "cholesterol",
  );
  const pressure = condition === "blood_pressure" ? pressureSummary(readings, new Date(asOf).getTime()) : null;
  const sparkMetric = condition === "blood_pressure" ? "systolic" : "ldl";
  const sparkScale = condition === "blood_pressure" ? "mmHg" : ldlScale;
  const sparkPoints = recentPoints(entries, sparkMetric, sparkScale, asOf);
  const sparkChange = plottedChange(sparkPoints);
  const sparkReading =
    sparkPoints.length > 1
      ? `${formatShown(sparkPoints[0].value)} to ${formatShown(sparkPoints[sparkPoints.length - 1].value)}`
      : sparkPoints.length === 1
        ? formatShown(sparkPoints[0].value)
        : "";

  useEffect(() => {
    dialogRef.current?.close();
  }, [condition]);

  if (entries.length === 0) {
    return null;
  }

  function show() {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>(".history-close")?.focus();
  }

  function hide() {
    dialogRef.current?.close();
  }

  const historyName = condition === "blood_pressure" ? "View blood pressure history" : "View LDL history";
  const pressureCaption = sparkPoints.length > 0 ? null : "No blood pressure readings in the last 14 days";
  const pressureLabel = [historyName, pressure?.weeklyDelta ? `${pressure.weeklyDelta} versus last week` : null, pressureCaption]
    .filter(Boolean)
    .join(". ");
  const sparkCaption = sparkPoints.length > 0 ? null : "No LDL readings in the last 14 days";
  const sparkLabel = [
    historyName,
    sparkReading ? `LDL ${sparkReading}` : "LDL",
    sparkChange?.text,
    sparkCaption,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <>
      {condition === "blood_pressure" ? (
        <button type="button" className="spark-button" aria-label={pressureLabel} onClick={show}>
          {sparkPoints.length > 0 ? (
            <span className="spark-track">
              <Sparkline points={sparkPoints} />
            </span>
          ) : null}
          {pressureCaption ? <span className="spark-caption">{pressureCaption}</span> : null}
        </button>
      ) : (
        <button type="button" className="spark-button" aria-label={sparkLabel} onClick={show}>
          <span className="spark-name">LDL</span>
          {sparkPoints.length > 0 ? (
            <span className="spark-track">
              <Sparkline points={sparkPoints} />
              {sparkChange ? <span className={`spark-change is-${sparkChange.tone}`}>{sparkChange.text}</span> : null}
            </span>
          ) : null}
          {sparkCaption ? <span className="spark-caption">{sparkCaption}</span> : null}
        </button>
      )}
      <dialog
        ref={dialogRef}
        className="history-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            hide();
          }
        }}
      >
        <div className="history-head">
          <h2 id={titleId}>{condition === "blood_pressure" ? "Blood pressure" : "LDL"}</h2>
          <button type="button" className="history-close" onClick={hide}>
            Close
          </button>
        </div>
        <ReadingHistoryPanel condition={condition} readings={readings} />
      </dialog>
    </>
  );
}

export function ReadingHistoryPanel({
  condition,
  readings,
}: {
  condition: HistoryCondition;
  readings: HistoryReading[];
}) {
  const router = useRouter();
  const entries = historyEntries(readings, condition);
  const metrics = historyMetrics(condition);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);

  useEffect(() => {
    setPendingKey(null);
    setError(null);
  }, [condition]);
  const shown = entries.filter((entry) => !hidden.includes(entry.measuredAt));
  const canRemove = shown.some((entry) => entry.ids.length > 0);

  async function removeEntry(entry: (typeof entries)[number]) {
    const ids = entry.ids.slice(0, 8);

    if (ids.length === 0) {
      return;
    }

    setBusyKey(entry.measuredAt);
    setError(null);

    try {
      const response = await fetch("/api/missions/readings", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setError(body.message || "That entry could not be removed.");
        setBusyKey(null);
        return;
      }

      setHidden((keys) => [...keys, entry.measuredAt]);
      setPendingKey(null);
      setBusyKey(null);
      router.refresh();
    } catch {
      setError("That entry could not be removed.");
      setBusyKey(null);
    }
  }

  if (shown.length === 0) {
    return error ? <p className="history-remove-error">{error}</p> : null;
  }

  return (
    <div className="history-panel">
      <p className="history-panel-title">Prior readings</p>
      {error ? <p className="history-remove-error">{error}</p> : null}
      <div className="history-table-wrap">
        <table className="history-table">
          <caption className="sr-only">Readings by date and time, Pacific Time</caption>
          <thead>
            <tr>
              <th scope="col">When</th>
              {metrics.map((metric) => (
                <th key={metric} scope="col">
                  {historyShortLabels[metric] ?? historyLabels[metric]}
                </th>
              ))}
              <th scope="col">Sharing</th>
              {canRemove ? (
                <th scope="col">
                  <span className="sr-only">Remove</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {shown.map((entry) => (
              <tr key={entry.measuredAt}>
                <td>
                  <span className="history-when">
                    <span>{dateFormat.format(entry.time)}</span>
                    <span>{timeFormat.format(entry.time)}</span>
                  </span>
                </td>
                {metrics.map((metric) => {
                  const item = entry.values[metric];

                  return (
                    <td key={metric}>
                      {item ? `${formatShown(item.value)} ${unitLabel(item.unit)}` : "—"}
                    </td>
                  );
                })}
                <td className="history-share">{entry.privacy}</td>
                {canRemove ? (
                  <td className="history-remove">
                    {entry.ids.length === 0 ? null : pendingKey === entry.measuredAt ? (
                      <span className="reading-delete-confirm">
                        <button
                          type="button"
                          className="reading-delete"
                          disabled={busyKey === entry.measuredAt}
                          onClick={() => void removeEntry(entry)}
                        >
                          Remove
                        </button>
                        <button type="button" className="reading-keep" onClick={() => setPendingKey(null)}>
                          Keep
                        </button>
                      </span>
                    ) : (
                      <button type="button" className="reading-delete" onClick={() => setPendingKey(entry.measuredAt)}>
                        Remove
                      </button>
                    )}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatShown(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function recentPoints(
  entries: ReturnType<typeof historyEntries>,
  metric: string,
  scale: "mmHg" | "mg/dL" | "mmol/L",
  asOf: string,
) {
  const now = Date.parse(asOf);
  const recent = entries.filter((entry) => Number.isFinite(now) && entry.time <= now && now - entry.time <= 14 * 86400000);

  return seriesPoints(recent, metric, scale);
}

function Sparkline({ points }: { points: { time: number; value: number }[] }) {
  const layout = sparkLayout(points);

  if (!layout) {
    return null;
  }

  if (layout.markers.length === 1) {
    return (
      <span className="spark-plot is-single">
        <span className="spark-dot" aria-hidden="true" />
        <span className="spark-value">{formatShown(layout.markers[0].value)}</span>
      </span>
    );
  }

  const [start, end] = layout.markers;

  return (
    <span className="spark-plot">
      <SparkGutter value={start.value} align={start.y / layout.height} side="start" />
      <span className="spark-line">
        <svg className="sparkline" viewBox={`0 0 ${layout.width} ${layout.height}`} preserveAspectRatio="none" aria-hidden="true">
          <path
            d={layout.path}
            fill="none"
            stroke="#8b977f"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {layout.markers.map((marker) => (
          <span
            key={marker.role}
            className="spark-dot"
            style={{
              left: marker.role === "end" ? "100%" : "0%",
              top: `${(marker.y / layout.height) * 100}%`,
            }}
            aria-hidden="true"
          />
        ))}
      </span>
      <SparkGutter value={end.value} align={end.y / layout.height} side="end" />
    </span>
  );
}

function SparkGutter({ value, align, side }: { value: number; align: number; side: "start" | "end" }) {
  const text = formatShown(value);
  const top = `${Math.min(86, Math.max(14, align * 100))}%`;

  return (
    <span className={`spark-gutter is-${side}`}>
      <span className="spark-value spark-value-sizer" aria-hidden="true">
        {text}
      </span>
      <span className="spark-value is-placed" style={{ top }}>
        {text}
      </span>
    </span>
  );
}

function sparkLayout(points: { time: number; value: number }[]) {
  if (points.length === 0) {
    return null;
  }

  const width = 120;
  const height = 40;

  if (points.length === 1) {
    return {
      width,
      height,
      path: "",
      markers: [{ x: 0, y: height / 2, value: points[0].value, role: "only" as const }],
    };
  }

  const min = Math.min(...points.map((point) => point.value));
  const max = Math.max(...points.map((point) => point.value));
  const span = Math.max(max - min, 1);
  const yTop = 8;
  const yBottom = 32;
  const coords = points.map((point, index) => ({
    x: (index / (points.length - 1)) * width,
    y: yBottom - ((point.value - min) / span) * (yBottom - yTop),
    value: point.value,
  }));

  return {
    width,
    height,
    path: coords.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" "),
    markers: [
      { ...coords[0], role: "start" as const },
      { ...coords[coords.length - 1], role: "end" as const },
    ],
  };
}

function LineChart({
  series,
  scale,
  title,
  empty = "No readings to graph yet.",
}: {
  series: { metric: string; name: string; color: string; points: { time: number; value: number }[] }[];
  scale: string;
  title?: string;
  empty?: string;
}) {
  const points = series.flatMap((item) => item.points);

  if (points.length === 0) {
    return <p className="stat-note">{empty}</p>;
  }

  const width = 560;
  const height = 220;
  const pad = { left: 44, right: 12, top: 16, bottom: 28 };
  const minValue = Math.min(...points.map((point) => point.value));
  const maxValue = Math.max(...points.map((point) => point.value));
  const valuePad = Math.max((maxValue - minValue) * 0.12, 4);
  const low = minValue - valuePad;
  const high = maxValue + valuePad;
  const minTime = Math.min(...points.map((point) => point.time));
  const maxTime = Math.max(...points.map((point) => point.time));
  const timeSpan = maxTime - minTime;
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;

  function xFor(time: number) {
    if (timeSpan === 0) {
      return pad.left + plotWidth / 2;
    }

    return pad.left + ((time - minTime) / timeSpan) * plotWidth;
  }

  function yFor(value: number) {
    return pad.top + (1 - (value - low) / (high - low)) * plotHeight;
  }

  const ticks = [high, (high + low) / 2, low];
  const bounds = { left: pad.left + 2, right: width - pad.right, top: 2, bottom: pad.top + plotHeight };
  const labels = chartValueLabels(series, xFor, yFor, bounds);
  const summary = series
    .filter((item) => item.points.length > 0)
    .map((item) => {
      const first = formatShown(item.points[0].value);
      const last = formatShown(item.points[item.points.length - 1].value);

      return item.points.length === 1 ? `${item.name} ${first}` : `${item.name} ${first} to ${last}`;
    })
    .join(". ");
  const chartLabel = `${title ? `${title} line graph` : `Line graph in ${scale}`}. ${summary}`;

  return (
    <figure className="history-chart">
      {title ? <p className="history-chart-title">{title}</p> : null}
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={chartLabel}>
        {ticks.map((tick) => {
          const y = yFor(tick);

          return (
            <g key={tick}>
              <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#efeae6" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fill="#8a8681" fontSize="12">
                {Math.round(tick)}
              </text>
            </g>
          );
        })}
        {series.map((item) => {
          const drawn = item.points.map((point) => `${xFor(point.time).toFixed(1)},${yFor(point.value).toFixed(1)}`);

          return (
            <g key={item.metric}>
              {drawn.length > 1 ? (
                <polyline
                  points={drawn.join(" ")}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ) : null}
              {item.points.map((point) => (
                <circle key={`${item.metric}-${point.time}`} cx={xFor(point.time)} cy={yFor(point.value)} r="3.5" fill={item.color} />
              ))}
            </g>
          );
        })}
        <text x={pad.left} y={height - 8} fill="#8a8681" fontSize="12">
          {dateFormat.format(minTime)}
        </text>
        {timeSpan > 0 ? (
          <text x={width - pad.right} y={height - 8} textAnchor="end" fill="#8a8681" fontSize="12">
            {dateFormat.format(maxTime)}
          </text>
        ) : null}
        {labels.map((label) => (
          <text
            key={label.key}
            className="chart-value"
            x={label.x}
            y={label.y}
            textAnchor={label.anchor}
            fill={label.color}
            stroke="#fffcfb"
            strokeWidth="3"
            paintOrder="stroke"
            strokeLinejoin="round"
            fontSize={chartValueSize}
            fontWeight="700"
          >
            {label.text}
          </text>
        ))}
      </svg>
      <figcaption>
        <ul className="chart-legend">
          {series.map((item) => (
            <li key={item.metric}>
              <span style={{ background: item.color }} />
              {item.name}
            </li>
          ))}
          <li>{scale}</li>
        </ul>
      </figcaption>
    </figure>
  );
}

const chartValueSize = 11;

type ChartSeries = { metric: string; color: string; points: { time: number; value: number }[] };

type ChartBounds = { left: number; right: number; top: number; bottom: number };

type ChartLabel = {
  key: string;
  text: string;
  color: string;
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
  left: number;
  top: number;
  width: number;
  height: number;
};

function chartValueLabels(
  series: ChartSeries[],
  xFor: (time: number) => number,
  yFor: (value: number) => number,
  bounds: ChartBounds,
) {
  const every = nudgeChartLabels(
    series.flatMap((item) => item.points.map((_, index) => placeChartLabel(item, index, xFor, yFor, bounds))),
    bounds,
  );

  if (!chartLabelsCollide(every)) {
    return every;
  }

  const ends = series.flatMap((item) => {
    const indexes = item.points.length <= 2 ? item.points.map((_, index) => index) : [0, item.points.length - 1];

    return indexes.map((index) => placeChartLabel(item, index, xFor, yFor, bounds));
  });

  return nudgeChartLabels(ends, bounds);
}

function placeChartLabel(
  item: ChartSeries,
  index: number,
  xFor: (time: number) => number,
  yFor: (value: number) => number,
  bounds: ChartBounds,
): ChartLabel {
  const point = item.points[index];
  const text = formatShown(point.value);
  const height = chartValueSize * 0.82;
  const width = text.length * chartValueSize * 0.62;
  const px = xFor(point.time);
  const py = yFor(point.value);
  const count = item.points.length;
  let anchor: ChartLabel["anchor"] = count === 1 ? "middle" : index === 0 ? "start" : index === count - 1 ? "end" : "middle";
  let x = anchor === "start" ? px + 5 : anchor === "end" ? px - 5 : px;
  const side = item.metric === "diastolic" ? "below" : "above";
  const placed = labelBaseline(py, side, height, bounds);
  let left = labelLeft(anchor, x, width);

  if (left < bounds.left) {
    anchor = "start";
    x = bounds.left;
    left = x;
  }

  if (left + width > bounds.right) {
    anchor = "end";
    x = bounds.right;
    left = x - width;
  }

  return {
    key: `${item.metric}-${point.time}-${index}`,
    text,
    color: item.color,
    x,
    y: placed.baseline,
    anchor,
    left,
    top: placed.top,
    width,
    height,
  };
}

function labelBaseline(py: number, side: "above" | "below", height: number, bounds: ChartBounds) {
  const gap = 8;
  const aboveTop = py - gap - height;
  const belowTop = py + gap;

  if (side === "below" && belowTop + height <= bounds.bottom) {
    return { baseline: belowTop + height, top: belowTop };
  }

  if (aboveTop >= bounds.top) {
    return { baseline: py - gap, top: aboveTop };
  }

  if (belowTop + height <= bounds.bottom) {
    return { baseline: belowTop + height, top: belowTop };
  }

  return { baseline: py - gap, top: Math.max(aboveTop, bounds.top) };
}

function labelLeft(anchor: ChartLabel["anchor"], x: number, width: number) {
  if (anchor === "start") {
    return x;
  }

  if (anchor === "end") {
    return x - width;
  }

  return x - width / 2;
}

function chartLabelsCollide(labels: ChartLabel[]) {
  for (let i = 0; i < labels.length; i++) {
    for (let j = i + 1; j < labels.length; j++) {
      if (labelsOverlap(labels[i], labels[j])) {
        return true;
      }
    }
  }

  return false;
}

function labelsOverlap(a: ChartLabel, b: ChartLabel) {
  const x = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
  const y = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);

  if (x <= 1 || y <= 1) {
    return false;
  }

  const smaller = Math.min(a.width * a.height, b.width * b.height);

  return smaller > 0 && x * y > smaller * 0.22;
}

function nudgeChartLabels(labels: ChartLabel[], bounds: ChartBounds) {
  const placed = labels.map((label) => ({ ...label, shifted: 0 }));

  for (let pass = 0; pass < 4; pass++) {
    let moved = false;

    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        if (!labelsOverlap(placed[i], placed[j])) {
          continue;
        }

        const lower = placed[i].top >= placed[j].top ? placed[i] : placed[j];

        if (lower.shifted >= 12 || lower.top + lower.height + 4 > bounds.bottom) {
          continue;
        }

        lower.top += 4;
        lower.y += 4;
        lower.shifted += 4;
        moved = true;
      }
    }

    if (!moved) {
      break;
    }
  }

  return placed;
}
