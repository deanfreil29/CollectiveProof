import assert from "node:assert/strict";

import {
  LDL_DEFAULT,
  bandCopy,
  challengesFor,
  cttPercent,
  displayedPercentile,
  goalRows,
  lifestyleSummary,
  longerMatters,
  MEDICINE_ROWS,
  mmolText,
  nearbyValues,
  LIFESTYLE_ROWS,
} from "../lib/ldl/evidence.ts";
import { isLinkableChallenge } from "../lib/missions/live.ts";

assert.equal(mmolText(145), "3.75");
assert.equal(displayedPercentile(145), 80);
assert.equal(displayedPercentile(85), 25);
assert.equal(displayedPercentile(210), 99);

const goals = goalRows(145);
assert.equal(goals[0]?.result, "about 10%");
assert.equal(goals[1]?.result, "about 25%");
assert.equal(goals[2]?.result, "about 40%");
assert.equal(goals[3]?.result, "Not estimated beyond the 1 mmol/L trial step");
assert.equal(goalRows(250)[0]?.result, "Not estimated beyond the 1 mmol/L trial step");

assert.equal(LIFESTYLE_ROWS[0]?.expected(145), "130–135");
assert.equal(LIFESTYLE_ROWS[1]?.expected(145), "about 133");
assert.equal(LIFESTYLE_ROWS[2]?.expected(145), "135–138");
assert.equal(LIFESTYLE_ROWS[3]?.expected(145), "135–140");
assert.equal(LIFESTYLE_ROWS[4]?.expected(145), "about 138");
assert.equal(LIFESTYLE_ROWS[5]?.expected(145), "about 120");

const summary = lifestyleSummary(145);
assert.equal(summary.lowest, 120);
assert.equal(summary.highest, 140);
assert.match(summary.text, /below the borderline range at best, but above 100/);

assert.equal(MEDICINE_ROWS[0]?.expected(145), "74–102");
assert.equal(MEDICINE_ROWS[1]?.expected(145), "73 or lower");
assert.equal(MEDICINE_ROWS[2]?.expected(145), "about 58 or lower");
assert.equal(MEDICINE_ROWS[3]?.expected(145), "about 119");
assert.equal(MEDICINE_ROWS[4]?.expected(145), "about 115");
assert.equal(MEDICINE_ROWS[5]?.expected(145), "about 71");
assert.equal(MEDICINE_ROWS[6]?.expected(145), "about 59");
assert.equal(MEDICINE_ROWS[7]?.expected(145), "about 57");

const longer = longerMatters(145);
assert.equal(longer.goal, 100);
assert.equal(longer.drop, 46);
assert.equal(longer.word, "a quarter");
assert.equal(cttPercent(46), 25);
assert.equal(longerMatters(250).word, null);
assert.match(longerMatters(250).personal, /not estimated/i);

assert.deepEqual(nearbyValues(145), [135, 140, 144, 146, 150, 155]);

const copy145 = bandCopy(145);
assert.match(copy145.meaning, /PREVENT calculator/);
assert.equal(copy145.questions.length, 3);
assert.equal(copy145.fhLead, null);

const copy210 = bandCopy(210);
assert.match(copy210.meaning, /highest tolerated statin/);
assert.match(copy210.fhLead ?? "", /210 mg\/dL is in the range/);

const copy260 = bandCopy(260);
assert.match(copy260.meaning, /adding non-statin medicines/);

assert.equal(challengesFor(145).find((challenge) => isLinkableChallenge(challenge.slug))?.slug, "try-the-portfolio-diet");
assert.equal(LDL_DEFAULT, 145);
assert.equal(goalRows(85)[0]?.result, "Already below");
assert.equal(goalRows(85)[1]?.result, "Already below");

console.log("ldl checks passed");
