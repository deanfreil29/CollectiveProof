import assert from "node:assert/strict";

import { challengeBrief, challengeSlugs } from "../lib/missions/briefs.ts";
import {
  SCIENCE_BACKED_LABEL,
  SCIENCE_BACKED_NOTE,
  hasMemberReportedChange,
  scienceBackedChange,
} from "../lib/missions/science-change.ts";

const expected: Record<string, string> = {
  "30-minute-daily-walk": "About 4 to 5 mmHg lower blood pressure",
  "cut-sodium": "5.4 to 8 mmHg lower blood pressure",
  "handful-of-nuts-daily": "About 4.8 mg/dL lower LDL",
  "oats-every-morning": "Under 5 mg/dL lower LDL",
  "plant-sterols-2g-a-day": "5% to 15% lower LDL",
  "psyllium-10g-a-day": "4% to 8% lower LDL",
  "switch-to-filtered-coffee": "Unfiltered coffee: 17.8 mg/dL higher LDL than paper-filtered coffee",
  "one-serving-of-soy": "About 26 mg/dL lower LDL for the combined Portfolio pattern",
  "quit-smoking": "Lower cardiovascular risk",
};

assert.equal(SCIENCE_BACKED_LABEL, "Science-backed change");
assert.equal(SCIENCE_BACKED_NOTE, "From research, not member results.");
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

console.log(`science-backed change checks passed (${challengeSlugs().length} challenges)`);
