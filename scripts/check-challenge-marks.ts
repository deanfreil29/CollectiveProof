import assert from "node:assert/strict";

import { ldlRetestDay, skipStatusCopy, skipsLeft } from "../lib/missions/marks.ts";
import { mealGuide } from "../lib/missions/meal-guides.ts";
import { challengeDays } from "../lib/missions/progress.ts";

assert.equal(ldlRetestDay(42, "ldl", ["cholesterol"]), 42);
assert.equal(ldlRetestDay(56, "ldl", ["cholesterol"]), 42);
assert.equal(ldlRetestDay(30, "ldl", ["cholesterol"]), null);
assert.equal(ldlRetestDay(42, "blood_pressure", ["blood_pressure"]), null);
assert.equal(ldlRetestDay(42, "blood_pressure", ["blood_pressure", "cholesterol"]), 42);
assert.equal(ldlRetestDay(42, "triglycerides", []), 42);
assert.equal(skipsLeft(0), 3);
assert.equal(skipsLeft(2), 1);
assert.equal(skipsLeft(3), 0);
assert.equal(skipStatusCopy(1, true), "Skipped today. 2 skips left.");
assert.equal(skipStatusCopy(3, true), "Skipped today. No skips left.");
assert.equal(skipStatusCopy(3, false), "No skips left.");
assert.equal(skipStatusCopy(0, false), "");

const today = new Date(2026, 11, 3, 12, 0, 0);
const days = challengeDays("2026-12-01T16:00:00.000Z", 42, ["2026-12-01"], today, [], ["2026-12-02"]);
assert.equal(days[0].logged, true);
assert.equal(days[0].skipped, false);
assert.equal(days[1].key, "2026-12-02");
assert.equal(days[1].skipped, true);
assert.equal(days[1].logged, false);
assert.equal(days[2].today, true);
assert.equal(days[2].logged, false);

const overridden = challengeDays("2026-12-01T16:00:00.000Z", 42, ["2026-12-02"], today, ["2026-12-02"], ["2026-12-02"]);
assert.equal(overridden[1].skipped, true);
assert.equal(overridden[1].logged, false);

assert.ok(mealGuide("plant-sterols-2g-a-day"));
assert.ok(mealGuide("oats-every-morning"));
assert.equal(mealGuide("psyllium-10g-a-day"), null);
assert.equal(mealGuide("30-minute-daily-walk"), null);
assert.equal(mealGuide("plant-sterols-2g-a-day")?.shopping[0].includes("plant sterols"), true);

const potassium = mealGuide("potassium-rich-foods");
assert.ok(potassium);
assert.ok((potassium?.shopping.length ?? 0) >= 10);
assert.ok((potassium?.meals.length ?? 0) >= 4);
const potassiumShop = potassium?.shopping.join("\n").toLowerCase() ?? "";
for (const needle of [
  "banana",
  "orange",
  "potato",
  "sweet potato",
  "tomato",
  "leafy",
  "avocado",
  "yogurt",
  "bean",
  "fish",
  "nut",
  "2,000 mg",
]) {
  assert.match(potassiumShop, new RegExp(needle.replace(",", "\\,")), `potassium shopping missing ${needle}`);
}

console.log("challenge mark checks passed");
