import assert from "node:assert/strict";

import {
  buildStarter,
  challengesToStart,
  savedChallengeSlugs,
  divisionCopy,
  ldlDivision,
  readingsFromDraft,
  researchLine,
  seasonOffer,
  toggleExclusive,
  type OnboardingDraft,
} from "../lib/onboarding/catalog.ts";

const base: OnboardingDraft = {
  step: "path",
  goal: "ldl",
  ldl: "142",
  apob: "90",
  triglycerides: "",
  totalCholesterol: "210",
  lipidDate: "2026-06-15",
  systolic: "",
  diastolic: "",
  bpDate: "",
  skippedNumbers: false,
  habits: ["diet"],
  meds: ["none"],
  eating: ["none"],
  safety: ["none"],
  path: "starter",
  starter: [],
  picked: [],
  shareResults: false,
};

const diet = buildStarter(base);
assert.equal(diet[0]?.slug, "psyllium-10g-a-day");
assert.equal(diet.length, 5);
assert.deepEqual(
  diet.map((card) => card.startWeek),
  [1, 4, 7, 10, 12],
);
assert.ok(diet.every((card) => card.slug !== "lift-twice-a-week"));

const heart = buildStarter({
  ...base,
  goal: "both",
  habits: ["exercise"],
  safety: ["heart"],
});
assert.equal(heart[0]?.slug, "30-minute-daily-walk");
assert.ok(heart.every((card) => card.slug !== "lift-twice-a-week"));
assert.ok(heart.every((card) => card.slug !== "obtain-150-minutes-exercise-per-week"));

const vegan = buildStarter({ ...base, goal: "both", habits: ["diet"], eating: ["vegan"] });
assert.ok(vegan.every((card) => card.slug !== "mediterranean-diet"));
assert.ok(vegan.every((card) => card.slug !== "low-fat-dairy"));

const allergies = buildStarter({ ...base, goal: "ldl", habits: ["diet"], eating: ["allergies"] });
assert.ok(allergies.every((card) => card.slug !== "try-the-portfolio-diet"));
assert.ok(allergies.every((card) => card.slug !== "handful-of-nuts-daily"));

const kidney = buildStarter({ ...base, goal: "bp", habits: ["lifestyle"], safety: ["kidney"] });
assert.ok(kidney.every((card) => card.slug !== "potassium-rich-foods"));

assert.deepEqual(toggleExclusive(["statin"], "none", "none"), ["none"]);
assert.deepEqual(toggleExclusive(["none"], "statin", "none"), ["statin"]);
assert.equal(ldlDivision(142), "Started with LDL 130 to 159");
assert.match(divisionCopy(base), /130 to 159/);
assert.match(researchLine("build-a-dash-plate") ?? "", /BP: ↓5 to ↓8 mmHg/);
assert.match(researchLine("mediterranean-diet") ?? "", /LDL: ↓5 to ↓10 mg\/dL/);

const readings = readingsFromDraft(base);
assert.ok(!("error" in readings));
if (!("error" in readings)) {
  assert.deepEqual(
    readings.readings.map((reading) => reading.metric),
    ["ldl", "apob", "total_cholesterol"],
  );
  assert.equal(readings.readings[0]?.value, 142);
}

const started = challengesToStart({
  path: "starter",
  starter: [
    { slug: "psyllium-10g-a-day", startWeek: 1, paused: true },
    { slug: "olive-oil-for-butter", startWeek: 4, paused: false },
  ],
  picked: [],
});
assert.deepEqual(started, ["olive-oil-for-butter"]);

assert.deepEqual(
  challengesToStart({
    path: "starter",
    starter: [
      { slug: "psyllium-10g-a-day", startWeek: 1, paused: false },
      { slug: "olive-oil-for-butter", startWeek: 4, paused: false },
    ],
    picked: [],
  }),
  ["psyllium-10g-a-day", "olive-oil-for-butter"],
);

assert.deepEqual(
  challengesToStart({
    path: "pick",
    starter: [],
    picked: ["30-minute-daily-walk", "cut-sodium", "oats-every-morning"],
  }),
  ["30-minute-daily-walk", "cut-sodium", "oats-every-morning"],
);

assert.deepEqual(
  challengesToStart({
    path: "pick",
    starter: [],
    picked: [
      "30-minute-daily-walk",
      "cut-sodium",
      "oats-every-morning",
      "slow-breathing",
      "psyllium-10g-a-day",
      "handful-of-nuts-daily",
    ],
  }),
  ["30-minute-daily-walk", "cut-sodium", "oats-every-morning", "slow-breathing", "psyllium-10g-a-day"],
);

assert.deepEqual(
  savedChallengeSlugs({
    path: "pick",
    picked: ["30-minute-daily-walk", "cut-sodium", "oats-every-morning"],
    starter: [],
  }),
  ["30-minute-daily-walk", "cut-sodium", "oats-every-morning"],
);
assert.deepEqual(
  savedChallengeSlugs({
    path: "starter",
    picked: [],
    starter: [
      { slug: "psyllium-10g-a-day", startWeek: 1, paused: false },
      { slug: "olive-oil-for-butter", startWeek: 4, paused: true },
      { slug: "handful-of-nuts-daily", startWeek: 7, paused: false },
    ],
  }),
  ["psyllium-10g-a-day", "handful-of-nuts-daily"],
);

const season = seasonOffer("2026-12-09");
assert.equal(season?.slug, "winter-2027");

console.log("onboarding checks passed");
