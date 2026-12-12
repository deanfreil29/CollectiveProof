import assert from "node:assert/strict";

import { PLAN_PROMPTS, parsePlanLines, planPromptsFor, planSentence, serializePlanLines } from "../lib/missions/plan-prompts.ts";
import { SCIENCE_GRADES } from "../lib/missions/science-grades.ts";

const liveSlugs = Object.keys(SCIENCE_GRADES).sort();
const promptSlugs = Object.keys(PLAN_PROMPTS).sort();

assert.deepEqual(promptSlugs, liveSlugs, `Prompt slugs should match live science-backed challenges.\nMissing: ${liveSlugs.filter((slug) => !PLAN_PROMPTS[slug]).join(", ") || "none"}\nExtra: ${promptSlugs.filter((slug) => !SCIENCE_GRADES[slug]).join(", ") || "none"}`);

for (const slug of liveSlugs) {
  const prompts = planPromptsFor(slug);
  assert.equal(prompts.length, 3, `${slug} should have exactly 3 prompts`);

  const keys = prompts.map((prompt) => prompt.key);
  assert.equal(new Set(keys).size, keys.length, `${slug} has duplicate prompt keys`);

  for (const prompt of prompts) {
    assert.ok(/^[a-z0-9_]{1,40}$/.test(prompt.key), `${slug}.${prompt.key} is not a stable key`);
    assert.ok(prompt.before.trim().length > 0, `${slug}.${prompt.key} needs before text`);
    assert.ok((prompt.examples?.length ?? 0) <= 3, `${slug}.${prompt.key} has more than 3 examples`);
    if (prompt.examples && prompt.examples.length > 0) {
      for (const example of prompt.examples) {
        assert.ok(example.length <= 60, `${slug}.${prompt.key} example is longer than 60 characters`);
      }
    }
  }
}

const walk = planPromptsFor("30-minute-daily-walk")[0];
assert.equal(planSentence(walk, "  after dinner  "), "I'll walk at after dinner");
assert.equal(planSentence(walk, ""), "");

const coffee = planPromptsFor("switch-to-filtered-coffee");
assert.equal(planSentence(coffee[0], "a paper filter"), "Brew coffee with a paper filter");
assert.equal(
  planSentence(coffee[1], "drip, pour-over, or cold brew"),
  "When ordering at a café, I'll order drip, pour-over, or cold brew",
);
assert.equal(planSentence(coffee[2], "espresso, Americano, and French press"), "Avoid espresso, Americano, and French press");
assert.ok(!coffee.some((prompt) => /americano/i.test(prompt.before) || prompt.examples?.some((example) => /^an americano$/i.test(example))));

assert.deepEqual(parsePlanLines(""), []);
assert.deepEqual(parsePlanLines("  hello  "), ["hello"]);
assert.deepEqual(parsePlanLines('["beans on Sunday","walk after lunch"]'), ["beans on Sunday", "walk after lunch"]);
assert.equal(serializePlanLines(["hello"]), "hello");
assert.equal(serializePlanLines(["beans", "walk"]), '["beans","walk"]');
assert.equal(serializePlanLines(["", "  "]), "");

console.log(`ok ${liveSlugs.length} live challenges have 3 unique plan prompts`);
