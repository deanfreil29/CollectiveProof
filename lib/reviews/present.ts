import type { MedStartStats, ReviewListItem, ScienceOutcome, Scorecard } from "@/lib/reviews/types";

export type GaugeView = {
  label: string;
  value: string;
  place: number | null;
  worseZone: boolean;
  low: string;
  high: string;
};

const sciencePlace: Record<string, number> = {
  D: 0.14,
  C: 0.38,
  B: 0.62,
  A: 0.88,
};

export function emptyScienceOutcome(): ScienceOutcome {
  return { ready: false, label: null, rank: null };
}

export function asScienceOutcome(value: unknown): ScienceOutcome {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const label = typeof row.label === "string" ? row.label.trim() : "";
  const rank = typeof row.rank === "number" && Number.isFinite(row.rank) ? row.rank : null;
  const ready = row.ready === true && label.length > 0 && !/draft|sample/i.test(label);

  return {
    ready,
    label: ready ? label.slice(0, 80) : null,
    rank: ready ? rank : null,
  };
}

export function emptyScore(lowerIsBetter = true): Scorecard {
  return {
    science: "in_review",
    scienceOutcome: emptyScienceOutcome(),
    stars: null,
    starCount: 0,
    lowerIsBetter,
    clean: { ready: false, count: 0 },
    combo: { ready: false, count: 0 },
    bpMed: emptyMedStart(),
    cholesterolMed: emptyMedStart(),
  };
}

export function emptyMedStart(): MedStartStats {
  return { ready: false, answered: 0, started: 0 };
}

export function gaugesFor(item: Pick<ReviewListItem, "target" | "score">, mini = false): GaugeView[] {
  const gauges: GaugeView[] = [
    scienceGauge(item.score.science),
    scienceOutcomeGauge(item.score.scienceOutcome ?? emptyScienceOutcome()),
  ];

  if (item.score.clean.ready) {
    gauges.push(starGauge(item.score.stars, item.score.starCount, mini), outcomeGauge(item));
  }

  return gauges;
}

export function outcomeNote(item: Pick<ReviewListItem, "kind" | "target" | "score">) {
  const clean = item.score.clean;
  const noun = item.kind === "mission" ? counted(clean.count, "clean result", "clean results") : counted(clean.count, "member", "members");

  if (!clean.ready || clean.medianPercent === undefined || clean.medianAbsolute === undefined) {
    return `Not enough data yet. Be one of the first 10. ${noun} so far.`;
  }

  const headline =
    item.target === "blood_pressure"
      ? `${pair(clean.medianAbsolute, clean.diastolicAbsolute)}. ${counted(clean.count, "member", "members")}.`
      : `${signed(clean.medianPercent)}% · ${signed(clean.medianAbsolute)} mg/dL. ${counted(clean.count, "member", "members")}.`;
  const range =
    item.target === "blood_pressure" && clean.lowAbsolute !== undefined && clean.highAbsolute !== undefined
      ? ` Middle 50%: ${signed(clean.lowAbsolute)} to ${signed(clean.highAbsolute)} mmHg.`
      : clean.lowPercent !== undefined && clean.highPercent !== undefined
        ? ` Middle 50%: ${signed(clean.lowPercent)}% to ${signed(clean.highPercent)}%.`
        : "";
  const combo = comboSentence(item);
  const meds = medStartSentence(item);

  return `${headline}${range} Member-reported.${combo}${meds}`;
}

function medStartSentence(item: Pick<ReviewListItem, "score">) {
  const parts = [
    item.score.bpMed.ready && item.score.bpMed.percent !== undefined
      ? `${item.score.bpMed.percent}% started a blood pressure medicine (${item.score.bpMed.answered} members).`
      : "",
    item.score.cholesterolMed.ready && item.score.cholesterolMed.percent !== undefined
      ? `${item.score.cholesterolMed.percent}% started a cholesterol medicine (${item.score.cholesterolMed.answered} members).`
      : "",
  ].filter(Boolean);

  if (parts.length === 0) {
    return "";
  }

  return ` ${parts.join(" ")}`;
}

function scienceOutcomeGauge(outcome: ScienceOutcome): GaugeView {
  return {
    label: "Science outcome",
    value: outcome.ready && outcome.label ? arrowize(outcome.label) : "Not reported yet",
    place: null,
    worseZone: false,
    low: "Smaller",
    high: "Larger",
  };
}

function scienceGauge(science: string): GaugeView {
  const grade = sciencePlace[science] !== undefined;

  return {
    label: "Science grade",
    value: grade ? science : science === "not_studied" || science === "not_yet_studied" ? "Not yet studied" : "In review",
    place: grade ? sciencePlace[science] : null,
    worseZone: false,
    low: "D",
    high: "A",
  };
}

function starGauge(stars: number | null, count: number, mini: boolean): GaugeView {
  const ready = stars !== null && count > 0;
  const shown = ready ? trimNumber(stars) : "";

  return {
    label: "Community grade",
    value: ready ? (mini ? `★ ${shown}` : `★ ${shown} · ${counted(count, "rating", "ratings")}`) : mini ? "No ratings yet" : "Not enough data yet",
    place: ready ? clamp(stars / 5) : null,
    worseZone: false,
    low: "0",
    high: "5",
  };
}

function outcomeGauge(item: Pick<ReviewListItem, "target" | "score">): GaugeView {
  const clean = item.score.clean;

  if (clean.ready && clean.medianPercent !== undefined && clean.medianAbsolute !== undefined) {
    const improvement = item.score.lowerIsBetter ? -clean.medianPercent : clean.medianPercent;

    return {
      label: "Community outcome",
      value: outcomeShort(item.target, clean),
      place: outcomePlace(improvement),
      worseZone: true,
      low: "Worse",
      high: "Substantial",
    };
  }

  return {
    label: "Community outcome",
    value: "Not enough data yet",
    place: null,
    worseZone: true,
    low: "Worse",
    high: "Substantial",
  };
}

function outcomeShort(target: string, clean: Scorecard["clean"]) {
  if (clean.medianAbsolute === undefined) {
    return "Not enough data yet";
  }

  if (target === "blood_pressure") {
    return pair(clean.medianAbsolute, clean.diastolicAbsolute);
  }

  if (clean.medianPercent === undefined) {
    return "Not enough data yet";
  }

  return `${signed(clean.medianPercent)}% ${metricName(target)}`;
}

function comboSentence(item: Pick<ReviewListItem, "kind" | "target" | "score">) {
  const combo = item.score.combo;

  if (item.kind !== "mission" || !combo.ready || combo.medianPercent === undefined || combo.medianAbsolute === undefined) {
    return "";
  }

  const value = item.target === "blood_pressure" ? pair(combo.medianAbsolute, combo.diastolicAbsolute) : `${signed(combo.medianPercent)}%`;

  return ` Combo: ${value} · ${counted(combo.count, "member", "members")}.`;
}

function pair(systolic: number, diastolic: number | undefined) {
  if (diastolic === undefined) {
    return `${signed(systolic)} mmHg`;
  }

  return `${signed(systolic)}/${signed(diastolic)} mmHg`;
}

function metricName(target: string) {
  const names: Record<string, string> = {
    ldl: "LDL",
    hdl: "HDL",
    triglycerides: "triglycerides",
    total_cholesterol: "total cholesterol",
    weight: "weight",
  };

  return names[target] ?? "result";
}

function outcomePlace(improvement: number) {
  const noEffect = 0.14;

  if (improvement <= -15) {
    return 0.02;
  }

  if (improvement < 0) {
    return 0.02 + ((improvement + 15) / 15) * (noEffect - 0.02);
  }

  if (improvement >= 20) {
    return 0.98;
  }

  return noEffect + (improvement / 20) * (0.98 - noEffect);
}

function arrowize(value: string) {
  return value
    .replaceAll("−", "↓")
    .replace(/(^|[\s:/])\+(?=\d)/g, "$1↑")
    .replace(/(^|[\s:/])-(?=\d)/g, "$1↓");
}

function signed(value: number) {
  const text = trimNumber(Math.abs(value));

  if (value > 0) {
    return `↑${text}`;
  }

  if (value < 0) {
    return `↓${text}`;
  }

  return "0";
}

function trimNumber(value: number) {
  const rounded = Math.round(value * 10) / 10;

  return Number.isInteger(rounded) ? String(Math.abs(rounded)) : Math.abs(rounded).toFixed(1);
}

function counted(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function conditionNames(conditions: string[]) {
  const names = conditions.map((condition) => (condition === "cholesterol" ? "Cholesterol" : condition === "blood_pressure" ? "Blood pressure" : condition));

  return names.join(" · ");
}

export type ResultMetric = {
  id: string;
  name: string;
  research: string;
};

export function scienceResultRows(label: string | null | undefined): ResultMetric[] {
  if (!label) {
    return [];
  }

  const text = arrowize(label);
  const rows: ResultMetric[] = [];

  for (const line of text.split(/\n+/)) {
    rows.push(...parseMetricLine(line.trim()));
  }

  if (rows.length === 0) {
    const compact = text.replace(/\s+/g, " ").trim();

    if (compact && compact !== "Not reported yet") {
      rows.push({ id: "outcome", name: "Outcome", research: compact });
    }
  }

  return rows;
}

export function communityMetricCell(id: string, item: Pick<ReviewListItem, "target" | "score">) {
  const clean = item.score.clean;

  if (!clean.ready) {
    return null;
  }

  if ((id === "sys" || id === "bp") && clean.medianAbsolute !== undefined) {
    return `${spacedArrow(signed(clean.medianAbsolute))} mmHg`;
  }

  if (id === "dia" && clean.diastolicAbsolute !== undefined) {
    return `${spacedArrow(signed(clean.diastolicAbsolute))} mmHg`;
  }

  if ((id === "ldl" || id === "tg" || id === "outcome") && item.target !== "blood_pressure" && clean.medianAbsolute !== undefined) {
    const unit = item.target === "hdl" ? "%" : "mg/dL";
    return `${spacedArrow(signed(clean.medianAbsolute))}${unit === "%" ? "%" : ` ${unit}`}`;
  }

  return null;
}

export function researchGrade(science: string) {
  return sciencePlace[science] !== undefined ? science : null;
}

export function communityGradeCell(stars: number | null, count: number) {
  if (stars === null || count < 1) {
    return "Pending";
  }

  return `${trimNumber(stars)} / 5`;
}

function parseMetricLine(line: string): ResultMetric[] {
  if (!line) {
    return [];
  }

  const dual = line.match(/↓?\s*([\d.]+)\s*\/\s*↓?\s*([\d.]+)\s*mmHg/i);

  if (dual) {
    return [
      { id: "sys", name: "Systolic BP", research: `↓ ${dual[1]} mmHg` },
      { id: "dia", name: "Diastolic BP", research: `↓ ${dual[2]} mmHg` },
    ];
  }

  if (/mmHg/i.test(line)) {
    const range = line.match(/↓?\s*([\d.]+)\s+to\s+↓?\s*([\d.]+)\s*mmHg/i);

    if (range) {
      return [{ id: "bp", name: "Blood pressure", research: `↓ ${range[1]}–${range[2]} mmHg` }];
    }

    const single = line.match(/↓?\s*([\d.]+)\s*mmHg/i);

    if (single) {
      const extra = /per\s+kg/i.test(line) ? " per kg" : "";
      return [{ id: "bp", name: "Blood pressure", research: `↓ ${single[1]} mmHg${extra}` }];
    }
  }

  const lipid = line.match(/↓?\s*([\d.]+)(?:\s+to\s+↓?\s*([\d.]+))?\s*(mg\/dL|%)/i);

  if (lipid) {
    const amount = lipid[2] ? `${lipid[1]}–${lipid[2]}` : lipid[1];
    const unit = lipid[3] === "%" ? "%" : " mg/dL";
    const value = `↓ ${amount}${unit}`;

    if (/LDL/i.test(line)) {
      return [{ id: "ldl", name: "LDL cholesterol", research: value }];
    }

    if (/HDL/i.test(line)) {
      return [{ id: "hdl", name: "HDL cholesterol", research: value.replace("↓", "↑") }];
    }

    if (/TG|triglyceride/i.test(line)) {
      return [{ id: "tg", name: "Triglycerides", research: value }];
    }
  }

  return [];
}

function spacedArrow(value: string) {
  return value.replace(/([↓↑])(?=\S)/g, "$1 ");
}
