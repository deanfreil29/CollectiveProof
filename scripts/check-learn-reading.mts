import assert from "node:assert/strict";

import { articleBlocks, splitParagraph, splitSentences } from "../lib/learn/reading.ts";

const united = splitSentences("In the United States, units are usually mg/dL. A different unit can look smaller.");
assert.equal(united.length, 2);
assert.equal(united[0], "In the United States, units are usually mg/dL.");

const kept = splitParagraph("One sentence stays whole. A second sentence stays with it.");
assert.deepEqual(kept, ["One sentence stays whole. A second sentence stays with it."]);

const split = splitParagraph(
  "Cholesterol is a building block. It has a travel problem. Your body packs it into particles. A lab report estimates the amount inside them.",
);
assert.equal(split.length, 2);
assert.match(split[0], /^Cholesterol is a building block\. It has a travel problem\.$/);

const ldl = articleBlocks(`LDL particles carry cholesterol and can become trapped in an artery wall.

Plaque builds over time, often without symptoms.

What travels through your blood

Cholesterol is a building block your body uses to make cells and hormones. It has a travel problem. Your body packs it into particles. A lab report estimates the amount inside them.

![From LDL to plaque. LDL travels in blood.](/learn/01-how-ldl-leads-to-plaque-in-your-arteries.svg)

Related challenges: 9. Swap Butter for Olive Oil.

Keep taking prescribed medicines. Do not stop or change them.`);

assert.equal(ldl[0]?.type, "points");
assert.equal(ldl.filter((block) => block.type === "heading").map((block) => (block.type === "heading" ? block.text : "")).join("|"), "What travels through your blood");
assert.equal(ldl.some((block) => block.type === "figure"), true);
assert.equal(ldl.filter((block) => block.type === "note").length, 2);
assert.equal(
  ldl.filter((block) => block.type === "paragraph").every((block) => block.type !== "paragraph" || block.text.length < 180),
  true,
);

const question = articleBlocks(`A large pour can count as more than one standard drink.

Those who drank more at baseline generally saw greater reductions.

Who saw a change in blood pressure?

A review of trials found a drop. The groups were uneven. The result was an average.`);
assert.ok(question.some((block) => block.type === "heading" && block.text === "Who saw a change in blood pressure?"));

const categories = articleBlocks(`Either number can put a reading in a higher range.

How U.S. categories work

For adults, the categories use both numbers. Normal pressure is below 120. Stage 1 starts at 130.`);
assert.ok(categories.some((block) => block.type === "heading" && block.text === "How U.S. categories work"));

console.log("learn reading checks passed");
