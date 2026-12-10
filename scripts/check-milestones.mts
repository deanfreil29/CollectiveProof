import assert from "node:assert/strict";

import {
  completedMilestoneKeys,
  formatMilestoneDate,
  isMilestoneChallenge,
  milestoneKeysFrom,
  milestoneNeedsEventDate,
  milestonePlanFor,
  milestoneProgress,
  milestoneSlugList,
  nextMilestoneStep,
} from "../lib/missions/milestones.ts";

const milestoneSlugs = milestoneSlugList();
assert.ok(milestoneSlugs.includes("sign-up-and-finish-a-race"));
assert.ok(milestoneSlugs.includes("finish-a-charity-walk-5-10-miles"));
assert.ok(milestoneSlugs.includes("complete-a-5k"));
assert.ok(milestoneSlugs.includes("complete-a-10k"));
assert.ok(milestoneSlugs.includes("complete-a-half-marathon"));
assert.ok(milestoneSlugs.includes("complete-a-marathon"));

for (const slug of milestoneSlugs) {
  assert.equal(isMilestoneChallenge({ slug }), true, `${slug} should be milestone`);
  const plan = milestonePlanFor({ slug });
  assert.ok(plan, `${slug} needs a plan`);
  assert.equal(plan.steps[0]?.ctaLabel, "Sign Up", `${slug} first CTA`);
  assert.ok(plan.steps.some((step) => step.key === "finish"), `${slug} finish step`);
}

assert.equal(isMilestoneChallenge({ slug: "30-minute-daily-walk", name: "30-Minute Daily Walk" }), false);
assert.equal(isMilestoneChallenge({ slug: "cut-sodium", name: "Reduce Sodium" }), false);
assert.equal(isMilestoneChallenge({ slug: "wall-sits", name: "Wall Sits" }), false);
assert.equal(isMilestoneChallenge({ name: "Sign Up and Finish a Race" }), true);

const race = milestonePlanFor({ slug: "sign-up-and-finish-a-race" });
assert.ok(race);
assert.equal(race.steps[0]?.title, "Sign up for a race");
assert.equal(race.steps[1]?.ctaLabel, "Log Race");

const walk = milestonePlanFor({ slug: "finish-a-charity-walk-5-10-miles" });
assert.ok(walk);
assert.equal(walk.steps[1]?.ctaLabel, "Log Walk");

const done = completedMilestoneKeys({ "sign-up": "2026-12-03T12:00:00Z", finish: "" });
assert.deepEqual(done, ["sign-up"]);

const next = nextMilestoneStep(race, ["sign-up"]);
assert.equal(next?.key, "finish");

const progress = milestoneProgress(race, ["sign-up", "finish"]);
assert.equal(progress.done, 2);
assert.equal(progress.total, 2);
assert.equal(progress.percent, 100);

assert.equal(milestoneNeedsEventDate(race.steps[0]), false);
assert.equal(milestoneNeedsEventDate(race.steps[1]), true);
assert.equal(milestoneNeedsEventDate(walk.steps[1]), true);
assert.deepEqual(milestoneKeysFrom(race, "sign-up"), ["sign-up", "finish"]);
assert.deepEqual(milestoneKeysFrom(race, "finish"), ["finish"]);
assert.equal(formatMilestoneDate("2026-12-06"), "December 6, 2026");
assert.equal(formatMilestoneDate(""), null);

console.log(`check-milestones: ${milestoneSlugs.length} milestone challenges asserted`);
