import assert from "node:assert/strict";

import {
  LIFESTYLE_ROWS,
  MEDICINE_ROWS,
  bpBandCopy,
  bpChallengesFor,
  bpCopyForReading,
  BP_GOAL_ROWS,
  bpGoalStatus,
  bpHubForReading,
  bpHubForValue,
  bpLifestyleSummary,
  bpLongerMatters,
  bpNearbyValues,
  bpStaticParams,
  displayedBpPercentile,
  BP_DEFAULT_SBP,
  exampleDiastolic,
  lifestyleExpected,
  medicineExpected,
  readingText,
} from "../lib/bp/evidence.ts";
import { isLinkableChallenge } from "../lib/missions/live.ts";

assert.equal(BP_DEFAULT_SBP, 137);
assert.equal(readingText(137), "137/60");
assert.equal(exampleDiastolic(90), 60);
assert.equal(exampleDiastolic(160), 70);
assert.equal(exampleDiastolic(200), 75);
for (let sbp = 90; sbp <= 200; sbp += 1) {
  assert.ok(exampleDiastolic(sbp) < 80, `diastolic for ${sbp} stays under 80`);
}

assert.equal(bpHubForValue(119)?.slug, "normal");
assert.equal(bpHubForValue(120)?.slug, "elevated");
assert.equal(bpHubForValue(137)?.slug, "stage-1");
assert.equal(bpHubForValue(159)?.slug, "stage-2");
assert.equal(bpHubForValue(180)?.slug, "stage-2-high");
assert.equal(bpHubForValue(181)?.slug, "severe");
assert.equal(bpHubForReading(137, 60)?.slug, "stage-1");
assert.equal(bpHubForReading(137, 90)?.slug, "stage-2");
assert.equal(bpHubForReading(115, 82)?.slug, "stage-1");
assert.equal(bpHubForReading(125, 75)?.slug, "elevated");
assert.equal(bpHubForReading(175, 125)?.slug, "severe");
assert.match(bpCopyForReading(137, 90).meaning, /bottom number of 90/);
assert.match(bpCopyForReading(175, 125).urgentLead ?? "", /bottom number of 125/);
assert.equal(bpStaticParams().length, 111 + 6);

assert.equal(displayedBpPercentile(137), 75);
assert.equal(displayedBpPercentile(90), 5);
assert.equal(displayedBpPercentile(200), 99);

assert.equal(BP_GOAL_ROWS.length, 2);
assert.equal(BP_GOAL_ROWS[0]?.label, "Under 130/80");
assert.match(BP_GOAL_ROWS[0]?.who ?? "", /diabetes or chronic kidney disease/);
assert.match(BP_GOAL_ROWS[1]?.who ?? "", /SPRINT trial/);
assert.equal(bpGoalStatus(137), "Your top number of 137 is not yet under 130. The bottom-number goal is under 80.");
assert.equal(bpGoalStatus(125), "Your top number of 125 is already under 130. The bottom-number goal is under 80.");
assert.equal(bpGoalStatus(125, 85), "Your 125/85 is not yet under the 130/80 goal.");
assert.equal(bpGoalStatus(125, 75), "Your 125/75 is already under the 130/80 goal.");

assert.equal(lifestyleExpected(LIFESTYLE_ROWS[0]!, 137), "129–132");
assert.equal(lifestyleExpected(LIFESTYLE_ROWS[1]!, 137), "131–132");
assert.equal(lifestyleExpected(LIFESTYLE_ROWS[0]!, 125), "about 122");

const summary = bpLifestyleSummary(137);
assert.equal(summary.lowest, 129);
assert.equal(summary.highest, 134);
assert.match(summary.text, /could reach under 130/);
assert.match(bpLifestyleSummary(165).text, /140 or higher/);

assert.equal(medicineExpected(MEDICINE_ROWS[0]!, 137), "about 128");
assert.equal(medicineExpected(MEDICINE_ROWS[5]!, 137), "about 119");

const longer = bpLongerMatters(137);
assert.equal(longer.goal, 130);
assert.equal(longer.drop, 8);
assert.equal(longer.word, "a fifth");
assert.equal(bpLongerMatters(110).goal, null);
assert.equal(bpLongerMatters(185).word, null);
assert.match(bpLongerMatters(185).personal, /not estimated/i);

assert.deepEqual(bpNearbyValues(137), [127, 132, 136, 138, 142, 147]);
assert.deepEqual(bpNearbyValues(90), [91, 95, 100]);

assert.equal(bpChallengesFor(137)[0]?.slug, "build-a-dash-plate");
assert.equal(
  bpChallengesFor(137).find((challenge) => isLinkableChallenge(challenge.slug))?.slug,
  "build-a-dash-plate",
);
assert.match(bpBandCopy(137).meaning, /PREVENT calculator/);
assert.equal(bpBandCopy(137).urgentLead, null);
assert.match(bpBandCopy(190).urgentLead ?? "", /190 mmHg is above 180/);
assert.equal(bpBandCopy(95).lowNote, true);

console.log("bp checks passed");
