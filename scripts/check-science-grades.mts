import { readFileSync } from "node:fs";

import { challengeSlugs } from "../lib/missions/briefs.ts";
import { SCIENCE_GRADES } from "../lib/missions/science-grades.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

const letters = new Set(["A", "B", "C", "D"]);
const sql = readFileSync(new URL("../supabase/migrations/20261209001000_science_grades.sql", import.meta.url), "utf8");

for (const slug of challengeSlugs()) {
  const entry = SCIENCE_GRADES[slug];
  assert(entry !== undefined, `missing science grade for ${slug}`);
  assert(letters.has(entry.grade), `${slug} grade must be A to D`);
  assert(entry.draft === true, `${slug} stays draft until a clinician approves it`);
  assert(sql.includes(`'${slug}', '${entry.grade}'`), `sql grade does not match ${slug}`);
}

const extra = Object.keys(SCIENCE_GRADES).filter((slug) => !challengeSlugs().includes(slug));
assert(extra.length === 0, `science grades without a challenge: ${extra.join(", ")}`);

console.log(`science grades ok (${challengeSlugs().length})`);
