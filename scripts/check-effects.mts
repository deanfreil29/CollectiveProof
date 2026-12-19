import assert from "node:assert/strict";

import {
  catalogCard,
  cholesterolSortKey,
  compareTuple,
  GUIDELINE_SUPPLEMENT_NOTE,
  POTASSIUM_CLINICIAN_WARNING,
} from "../lib/evidence/effects.ts";
import { challengeBrief } from "../lib/missions/briefs.ts";
import { isLinkableChallenge } from "../lib/missions/live.ts";

assert.equal(catalogCard("psyllium-10g-a-day")?.amount, "↓ 13 mg/dL at about 10 g/day");
assert.equal(catalogCard("oats-every-morning")?.amount, "↓ 7–10 mg/dL at 3 g or more oat beta-glucan/day");
assert.equal(catalogCard("plant-sterols-2g-a-day")?.amount, "↓ 8% at 2 g/day");
assert.equal(catalogCard("handful-of-nuts-daily")?.amount, "↓ 5 mg/dL per 1 oz/day");
assert.equal(
  catalogCard("olive-oil-for-butter")?.amount,
  "↓ 7 mg/dL when saturated fat falls from about 12% to 7% of calories",
);
assert.equal(
  catalogCard("switch-to-filtered-coffee")?.amount,
  "18 mg/dL lower LDL if you switch from about 6 cups/day unfiltered",
);
assert.equal(catalogCard("try-the-portfolio-diet")?.amount, "↓ 17%");
assert.equal(catalogCard("daily-meditation")?.amount, "↓ 5 mmHg for TM only");
assert.equal(catalogCard("yoga-or-tai-chi")?.amount, "Movement practice");
assert.equal(catalogCard("attend-a-fitness-class-once-a-week")?.amount, "Counts toward your weekly aerobic exercise");
assert.equal(catalogCard("30-minute-daily-walk")?.amount, "↓ 4–5 mmHg");
assert.equal(catalogCard("obtain-150-minutes-exercise-per-week")?.amount, "↓ 4–5 mmHg");

assert.ok(compareTuple(cholesterolSortKey("psyllium-10g-a-day"), cholesterolSortKey("skip-trans-fat")) < 0);
assert.ok(compareTuple(cholesterolSortKey("skip-trans-fat"), cholesterolSortKey("switch-to-filtered-coffee")) < 0);
assert.ok(compareTuple(cholesterolSortKey("switch-to-filtered-coffee"), cholesterolSortKey("lose-5-to-10-percent")) < 0);
assert.ok(compareTuple(cholesterolSortKey("lose-5-to-10-percent"), cholesterolSortKey("daily-meditation")) < 0);

assert.equal(isLinkableChallenge("try-the-portfolio-diet"), true);
assert.equal(isLinkableChallenge("switch-your-cooking-salt"), false);
assert.equal(isLinkableChallenge("psyllium-10g-a-day"), true);

assert.match(challengeBrief("psyllium-10g-a-day")?.guidelineNote ?? "", /does not recommend dietary supplements/);
assert.match(challengeBrief("plant-sterols-2g-a-day")?.guidelineNote ?? "", /does not recommend dietary supplements/);
assert.equal(challengeBrief("potassium-rich-foods")?.instructionWarning, POTASSIUM_CLINICIAN_WARNING);
assert.equal(challengeBrief("switch-your-cooking-salt")?.instructionWarning, POTASSIUM_CLINICIAN_WARNING);
assert.match(GUIDELINE_SUPPLEMENT_NOTE, /2026 ACC\/AHA guideline/);

console.log("effect-size checks passed");
