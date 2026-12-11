import assert from "node:assert/strict";

import { APOB_SPEC } from "../lib/markers/apob.ts";
import { HDL_SPEC } from "../lib/markers/hdl.ts";
import { LPA_SPEC, lpaToCanonicalNmol } from "../lib/markers/lpa.ts";
import { bandFor, isMarkerValue, toPageValue } from "../lib/markers/index.ts";
import { TG_SPEC } from "../lib/markers/tg.ts";
import { displayedPercentile } from "../lib/markers/shared.ts";

assert.equal(bandFor(120, TG_SPEC.bands)?.id, "optimal");
assert.equal(bandFor(150, TG_SPEC.bands)?.id, "borderline-high");
assert.equal(bandFor(500, TG_SPEC.bands)?.id, "high");
assert.equal(bandFor(1000, TG_SPEC.bands)?.id, "very-high");
assert.equal(TG_SPEC.lifestyleRows[0]?.expected(200), "about 160");
assert.equal(isMarkerValue(TG_SPEC, 39), false);
assert.equal(isMarkerValue(TG_SPEC, 150), true);

assert.equal(bandFor(70, APOB_SPEC.bands)?.id, "optimal");
assert.equal(bandFor(120, APOB_SPEC.bands)?.id, "high");
assert.equal(bandFor(140, APOB_SPEC.bands)?.id, "very-high");
assert.match(APOB_SPEC.meaningFor(145), /severe range/);

assert.equal(bandFor(35, HDL_SPEC.bands)?.id, "very-high");
assert.equal(bandFor(50, HDL_SPEC.bands)?.id, "borderline-high");
assert.equal(bandFor(60, HDL_SPEC.bands)?.id, "optimal");
assert.equal(HDL_SPEC.lifestyleRows[0]?.expected(50), "52–53");
assert.equal(HDL_SPEC.medicineRows[0]?.needsValue, false);

assert.equal(lpaToCanonicalNmol(50, "mg_dl"), 125);
assert.equal(lpaToCanonicalNmol(125, "nmol_l"), 125);
assert.equal(toPageValue(LPA_SPEC, 50, "mg_dl"), 125);
assert.equal(bandFor(125, LPA_SPEC.bands)?.id, "high");
assert.equal(bandFor(250, LPA_SPEC.bands)?.id, "very-high");
assert.equal(isMarkerValue(LPA_SPEC, 50, "mg_dl"), true);
assert.equal(isMarkerValue(LPA_SPEC, 50, "nmol_l"), true);

assert.equal(displayedPercentile(150, TG_SPEC.percentilePoints), 75);
assert.equal(displayedPercentile(40, HDL_SPEC.percentilePoints), 25);

console.log("marker checks passed");
