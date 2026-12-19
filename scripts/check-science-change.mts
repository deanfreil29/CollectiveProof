import assert from "node:assert/strict";

import { challengeBrief, challengeSlugs } from "../lib/missions/briefs.ts";
import {
  SCIENCE_BACKED_LABEL,
  catalogOutcomeLine,
  hasMemberReportedChange,
  scienceBackedChange,
} from "../lib/missions/science-change.ts";

const expected: Record<string, string> = {
  "30-minute-daily-walk": "BP: ↓4 to ↓5 mmHg\nLDL: ↓3 to ↓4 mg/dL",
  "cut-sodium": "↓5 to ↓8 mmHg",
  "handful-of-nuts-daily": "↓5 mg/dL LDL",
  "mediterranean-diet": "BP: ↓1 to ↓2 mmHg\nLDL: ↓5 to ↓10 mg/dL",
  "oats-every-morning": "↓7 to ↓10 mg/dL LDL",
  "plant-sterols-2g-a-day": "↓8% LDL",
  "psyllium-10g-a-day": "↓13 mg/dL LDL",
  "switch-to-filtered-coffee": "↓18 mg/dL LDL if you switch from about 6 cups/day unfiltered",
  "one-serving-of-soy": "↓5 to ↓8 mg/dL LDL",
  "olive-oil-for-butter": "↓7 mg/dL LDL",
  "daily-meditation": "Transcendental meditation in the blood pressure guideline",
  "slow-breathing": "↓3 to ↓5 mmHg",
  "yoga-or-tai-chi": "Yoga or tai chi as a movement practice",
  "attend-a-fitness-class-once-a-week": "Counts toward your weekly aerobic exercise",
  "complete-a-5k": "Counts toward your weekly aerobic exercise",
  "complete-a-half-marathon": "Counts toward your weekly aerobic exercise",
  "quit-smoking": "Large CV risk drop",
  "wall-sits": "↓7/↓3 mmHg",
  "build-a-dash-plate": "BP: ↓5 to ↓8 mmHg\nLDL: ↓4 mg/dL",
  "lift-twice-a-week": "BP: ↓2 to ↓3.5 mmHg\nLDL: ↓6 mg/dL",
  "low-fat-dairy": "BP: ↓5 to ↓8 mmHg\nLDL: ↓4 mg/dL",
  "lose-5-to-10-percent": "TG: ↓20 to ↓30%\nBP: ↓1 mmHg per kg",
};

assert.equal(SCIENCE_BACKED_LABEL, "Science outcome");
assert.equal(scienceBackedChange("not-a-challenge"), null);
assert.equal(hasMemberReportedChange(undefined), false);
assert.equal(hasMemberReportedChange({ clean: { ready: false, count: 0 } }), false);
assert.equal(hasMemberReportedChange({ clean: { ready: true, medianAbsolute: -4 } }), false);
assert.equal(
  hasMemberReportedChange({ clean: { ready: true, medianPercent: -6, medianAbsolute: -8 } }),
  true,
);

for (const slug of challengeSlugs()) {
  const brief = challengeBrief(slug);
  const value = scienceBackedChange(slug);

  assert.ok(brief, slug);
  assert.equal(typeof value, "string", slug);
  assert.ok(value && value.length > 0, slug);
  assert.doesNotMatch(value ?? "", /member/i, slug);
  assert.doesNotMatch(value ?? "", /diabetes/i, slug);

  const source = [
    brief?.scienceBefore,
    brief?.scienceLink,
    brief?.scienceAfter,
    brief?.scienceAlso?.before,
    brief?.scienceAlso?.link,
    brief?.scienceAlso?.after,
    ...(brief?.scienceMore ?? []).flatMap((item) => [item.before, item.link, item.after]),
  ].join(" ");

  for (const number of value?.match(/\d[\d,]*(?:\.\d+)?/g) ?? []) {
    assert.ok(source.includes(number), `${slug} uses ${number}, which is not in the Science copy`);
  }
}

for (const [slug, phrase] of Object.entries(expected)) {
  assert.equal(scienceBackedChange(slug), phrase, slug);
}

assert.equal(catalogOutcomeLine("build-a-dash-plate", "blood_pressure"), "SBP ↓ 5–8 mmHg");
assert.equal(catalogOutcomeLine("30-minute-daily-walk", "blood_pressure"), "SBP ↓ 4–5 mmHg");
assert.equal(catalogOutcomeLine("30-minute-daily-walk", "ldl"), "LDL ↓ 3–4 mg/dL");
assert.equal(catalogOutcomeLine("cut-sodium", "blood_pressure"), "SBP ↓ 5–8 mmHg");
assert.equal(catalogOutcomeLine("wall-sits", "blood_pressure"), "SBP ↓ 7 mmHg");
assert.equal(catalogOutcomeLine("oats-every-morning", "ldl"), "LDL ↓ 7–10 mg/dL at 3 g or more oat beta-glucan/day");
assert.equal(catalogOutcomeLine("plant-sterols-2g-a-day", "ldl"), "LDL ↓ 8% at 2 g/day");
assert.equal(catalogOutcomeLine("psyllium-10g-a-day", "ldl"), "LDL ↓ 13 mg/dL at about 10 g/day");
assert.equal(
  catalogOutcomeLine("switch-to-filtered-coffee", "ldl"),
  "18 mg/dL lower LDL if you switch from about 6 cups/day unfiltered",
);
assert.equal(catalogOutcomeLine("attend-a-fitness-class-once-a-week", "blood_pressure"), "Counts toward your weekly aerobic exercise");
assert.equal(catalogOutcomeLine("daily-meditation", "blood_pressure"), "SBP ↓ 5 mmHg for TM only");
assert.equal(catalogOutcomeLine("yoga-or-tai-chi", "blood_pressure"), "Movement practice");
assert.equal(catalogOutcomeLine("not-a-challenge", "blood_pressure"), null);

assert.doesNotMatch(scienceBackedChange("quit-smoking") ?? "", /mmHg|mg\/dL/);
assert.doesNotMatch(scienceBackedChange("quit-vaping") ?? "", /mmHg|mg\/dL/);

for (const slug of challengeSlugs()) {
  const brief = challengeBrief(slug);
  assert.ok(brief?.advice?.length, `${slug} needs Tips copy`);
}

const fitnessSlugs = [
  "30-minute-daily-walk",
  "lift-twice-a-week",
  "wall-sits",
  "yoga-or-tai-chi",
  "attend-a-fitness-class-once-a-week",
  "obtain-150-minutes-exercise-per-week",
  "complete-a-5k",
  "complete-a-10k",
  "complete-a-half-marathon",
  "complete-a-marathon",
  "sign-up-and-finish-a-race",
  "finish-a-charity-walk-5-10-miles",
];

for (const slug of fitnessSlugs) {
  const tips = challengeBrief(slug)?.advice.join("\n") ?? "";
  const links = tips.match(/https:\/\/[^\s)]+/g) ?? [];
  assert.ok(links.length >= 10, `${slug} Tips should include about 10 fitness resource links (found ${links.length})`);
  assert.match(tips, /classpass\.com/i, slug);
  assert.match(tips, /barrys\.com/i, slug);
  assert.match(tips, /f45training\.com/i, slug);
  assert.match(tips, /heart\.org\/?(\)|$)/i, slug);
  assert.doesNotMatch(tips, /heart\.org\/en\/get-involved\/events/i, slug);
  assert.doesNotMatch(tips, /yogaalliance\.org\/Directory/i, slug);
}

const meditationTips = challengeBrief("daily-meditation")?.advice.join("\n") ?? "";
const meditationLinks = meditationTips.match(/https:\/\/[^\s)]+/g) ?? [];
assert.ok(meditationLinks.length >= 8, `daily-meditation Tips should include about 8–10 links (found ${meditationLinks.length})`);
for (const host of ["headspace.com", "calm.com", "insighttimer.com", "tenpercent.com", "wakingup.com", "tm.org"]) {
  assert.match(meditationTips, new RegExp(host.replace(".", "\\."), "i"), `daily-meditation missing ${host}`);
}

console.log(`science-backed change checks passed (${challengeSlugs().length} challenges)`);
