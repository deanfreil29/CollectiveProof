import assert from "node:assert/strict";

import { challengeBrief, challengeSlugs } from "../lib/missions/briefs.ts";
import {
  SCIENCE_BACKED_LABEL,
  hasMemberReportedChange,
  scienceBackedChange,
} from "../lib/missions/science-change.ts";

const expected: Record<string, string> = {
  "30-minute-daily-walk": "About 4 to 5 mmHg lower blood pressure",
  "cut-sodium": "About 5 to 8 mmHg lower blood pressure",
  "handful-of-nuts-daily": "About 5 mg/dL lower LDL",
  "oats-every-morning": "About 5 mg/dL lower LDL",
  "plant-sterols-2g-a-day": "About 10% lower LDL",
  "psyllium-10g-a-day": "About 6% lower LDL",
  "switch-to-filtered-coffee": "Unfiltered coffee: about 18 mg/dL higher LDL than paper-filtered coffee",
  "one-serving-of-soy": "About 5 to 8 mg/dL lower LDL",
  "olive-oil-for-butter": "About 5 to 10 mg/dL lower LDL when the swap is consistent",
  "daily-meditation": "About 4 to 5 mmHg lower blood pressure for transcendental meditation in several trials",
  "slow-breathing": "About 3 to 5 mmHg lower blood pressure with regular practice",
  "yoga-or-tai-chi": "About 4 to 5 mmHg lower blood pressure",
  "attend-a-fitness-class-once-a-week": "About 4 to 5 mmHg lower blood pressure",
  "complete-a-5k": "About 4 to 5 mmHg lower blood pressure",
  "quit-smoking": "A large drop in heart attack and stroke risk",
};

assert.equal(SCIENCE_BACKED_LABEL, "Science-backed change");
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
