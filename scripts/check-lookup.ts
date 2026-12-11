import assert from "node:assert/strict";

import { lastBpFromReadings, lastLdlFromReadings, lastLipidFromReadings, lookupDate } from "../lib/readings/lookup.ts";

assert.equal(lookupDate("2026-12-03T08:00:00Z"), "Dec 3, 2026");

assert.deepEqual(
  lastLdlFromReadings([
    { metric: "ldl", value: 4, unit: "mmol_l", measured_at: "2026-12-01T12:00:00Z" },
    { metric: "ldl", value: 200, unit: "mg_dl", measured_at: "2026-11-01T12:00:00Z" },
  ]),
  { value: 155, measuredAt: "2026-12-01T12:00:00Z" },
);

assert.equal(lastLdlFromReadings([{ metric: "hdl", value: 50, unit: "mg_dl", measured_at: "2026-12-01T12:00:00Z" }]), null);

assert.deepEqual(
  lastBpFromReadings([
    { metric: "systolic", value: 137, unit: "mmhg", measured_at: "2026-12-03T08:00:00Z" },
    { metric: "diastolic", value: 82, unit: "mmhg", measured_at: "2026-12-03T08:00:00Z" },
    { metric: "systolic", value: 150, unit: "mmhg", measured_at: "2026-11-01T08:00:00Z" },
    { metric: "diastolic", value: 90, unit: "mmhg", measured_at: "2026-11-01T08:00:00Z" },
  ]),
  { systolic: 137, diastolic: 82, measuredAt: "2026-12-03T08:00:00Z" },
);

assert.equal(
  lastBpFromReadings([{ metric: "systolic", value: 137, unit: "mmhg", measured_at: "2026-12-03T08:00:00Z" }]),
  null,
);

assert.deepEqual(
  lastLipidFromReadings(
    [
      { metric: "triglycerides", value: 2, unit: "mmol_l", measured_at: "2026-12-01T12:00:00Z" },
      { metric: "triglycerides", value: 400, unit: "mg_dl", measured_at: "2026-11-01T12:00:00Z" },
    ],
    "triglycerides",
  ),
  { value: 177, measuredAt: "2026-12-01T12:00:00Z" },
);

assert.deepEqual(
  lastLipidFromReadings([{ metric: "apob", value: 92, unit: "mg_dl", measured_at: "2026-12-02T12:00:00Z" }], "apob"),
  { value: 92, measuredAt: "2026-12-02T12:00:00Z" },
);

assert.equal(
  lastLipidFromReadings([{ metric: "apob", value: 1, unit: "mmol_l", measured_at: "2026-12-02T12:00:00Z" }], "apob"),
  null,
);

console.log("lookup checks passed");

