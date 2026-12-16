import assert from "node:assert/strict";

import { chartNumber } from "../lib/readings/history.ts";
import { BP_VERY_HIGH, LDL_HIGH, readingAlerts, TRIGLYCERIDES_HIGH, withSharedSafetyCopy } from "../lib/readings/safety.ts";
import { cholesterolSummary, pressureSummary } from "../lib/readings/summary.ts";

assert.equal(chartNumber("ldl", 1, "mmol_l", "mg/dL"), 38.66976);
assert.equal(chartNumber("triglycerides", 1, "mmol_l", "mg/dL"), 88.57396);
assert.equal(chartNumber("ldl", 38.66976, "mg_dl", "mmol/L"), 1);
assert.equal(chartNumber("hdl", 150, "mg_dl", "mg/dL"), 150);

const now = Date.parse("2026-12-01T00:00:00Z");
const pressure = pressureSummary(
  [
    { metric: "systolic", value: 130, unit: "mmhg", measured_at: "2026-11-30T08:00:00Z" },
    { metric: "systolic", value: 140, unit: "mmhg", measured_at: "2026-11-28T08:00:00Z" },
    { metric: "diastolic", value: 80, unit: "mmhg", measured_at: "2026-11-30T08:00:00Z" },
    { metric: "diastolic", value: 90, unit: "mmhg", measured_at: "2026-11-28T08:00:00Z" },
    { metric: "systolic", value: 150, unit: "mmhg", measured_at: "2026-11-22T08:00:00Z" },
    { metric: "systolic", value: 160, unit: "mmhg", measured_at: "2026-11-20T08:00:00Z" },
    { metric: "diastolic", value: 70, unit: "mmhg", measured_at: "2026-11-22T08:00:00Z" },
    { metric: "diastolic", value: 90, unit: "mmhg", measured_at: "2026-11-20T08:00:00Z" },
  ],
  now,
);

assert.equal(pressure.averaged, true);
assert.equal(pressure.text, "135/85");
assert.equal(pressure.latest, "130/80");
assert.equal(pressure.average, "135/85");
assert.equal(pressure.weeklyChange, "Systolic −12.9% · Diastolic +6.3%");
assert.equal(pressure.weeklyDelta, "Systolic Down 20 mmHg · Diastolic Up 5 mmHg");

const singlePressure = pressureSummary(
  [
    { metric: "systolic", value: 128, unit: "mmhg", measured_at: "2026-11-30T08:00:00Z" },
    { metric: "diastolic", value: 82, unit: "mmhg", measured_at: "2026-11-30T08:00:00Z" },
  ],
  now,
);

assert.equal(singlePressure.averaged, false);
assert.equal(singlePressure.text, "128/82");
assert.equal(singlePressure.latest, "128/82");
assert.equal(singlePressure.average, "128/82");
assert.equal(singlePressure.weeklyChange, null);
assert.equal(singlePressure.weeklyDelta, null);

const olderPressure = pressureSummary(
  [
    { metric: "systolic", value: 144, unit: "mmhg", measured_at: "2026-10-01T08:00:00Z" },
    { metric: "diastolic", value: 88, unit: "mmhg", measured_at: "2026-10-01T08:00:00Z" },
  ],
  now,
);

assert.equal(olderPressure.averaged, false);
assert.equal(olderPressure.latest, "144/88");
assert.equal(olderPressure.average, "144/88");

const closeLabs = cholesterolSummary(
  [
    { metric: "ldl", value: 150, unit: "mg_dl", measured_at: "2026-11-30T12:00:00Z" },
    { metric: "ldl", value: 4, unit: "mmol_l", measured_at: "2026-11-28T12:00:00Z" },
    { metric: "hdl", value: 55, unit: "mg_dl", measured_at: "2026-11-30T12:00:00Z" },
    { metric: "hdl", value: 40, unit: "mg_dl", measured_at: "2026-11-27T12:00:00Z" },
  ],
  "mg_dl",
);

assert.deepEqual(
  closeLabs.rows.filter((row) => row.metric === "ldl" || row.metric === "hdl"),
  [
    { metric: "ldl", value: "150", unit: "mg/dL" },
    { metric: "hdl", value: "55", unit: "mg/dL" },
  ],
);
assert.equal(closeLabs.change, null);

const panelChange = cholesterolSummary(
  [
    { metric: "ldl", value: 4, unit: "mmol_l", measured_at: "2026-11-20T12:00:00Z" },
    { metric: "ldl", value: 200, unit: "mg_dl", measured_at: "2026-10-01T12:00:00Z" },
  ],
  "mg_dl",
);

assert.equal(panelChange.rows[0]?.value, "154.7");
assert.equal(panelChange.rows[0]?.unit, "mg/dL");
assert.equal(panelChange.change, "LDL −22.7%");

const tooClose = cholesterolSummary(
  [
    { metric: "ldl", value: 160, unit: "mg_dl", measured_at: "2026-11-29T12:00:00Z" },
    { metric: "ldl", value: 200, unit: "mg_dl", measured_at: "2026-11-02T12:00:00Z" },
  ],
  "mmol_l",
);

assert.equal(tooClose.change, null);
assert.equal(tooClose.rows[0]?.unit, "mmol/L");

const crisis = readingAlerts(
  [
    { metric: "systolic", value: 180, unit: "mmhg", measured_at: "2026-11-30T08:00:00Z" },
    { metric: "diastolic", value: 90, unit: "mmhg", measured_at: "2026-11-30T08:00:00Z" },
  ],
  "blood_pressure",
);

assert.deepEqual(crisis, [BP_VERY_HIGH]);

const low = readingAlerts(
  [{ metric: "systolic", value: 89, unit: "mmhg", measured_at: "2026-11-30T08:00:00Z" }],
  "blood_pressure",
);

assert.deepEqual(low, ["If you feel dizzy or faint, contact your doctor."]);

const lipids = readingAlerts(
  [
    { metric: "ldl", value: 140, unit: "mg_dl", measured_at: "2026-11-30T12:00:00Z" },
    { metric: "ldl", value: 5, unit: "mmol_l", measured_at: "2026-10-01T12:00:00Z" },
    { metric: "triglycerides", value: 5.65, unit: "mmol_l", measured_at: "2026-11-30T12:00:00Z" },
  ],
  "cholesterol",
);

assert.deepEqual(lipids, [TRIGLYCERIDES_HIGH]);
assert.equal(lipids.includes(LDL_HIGH), false);

const highLdl = readingAlerts(
  [{ metric: "ldl", value: 4.92, unit: "mmol_l", measured_at: "2026-11-30T12:00:00Z" }],
  "cholesterol",
);

assert.deepEqual(highLdl, [LDL_HIGH]);

const draft =
  "Take two readings at least one minute apart and save both.\n\nA very high reading calls for a different response. For a nonpregnant adult, if the top number is above 180 or the bottom is above 120 and you have chest pain, shortness of breath, new weakness, trouble speaking, or vision changes, call 911 in the U.S. right away. If you feel well, repeat after at least one minute. If it is still that high, contact your clinician immediately. Stroke symptoms or possible heart attack symptoms warrant emergency help at any reading.";
const aligned = withSharedSafetyCopy(draft);

assert.equal(aligned.includes("at least one minute apart"), true);
assert.equal(aligned.includes("repeat after at least one minute"), false);
assert.equal(aligned.includes(BP_VERY_HIGH), true);

console.log("number checks passed");
