import assert from "node:assert/strict";

import { parseStanding, standingGoals } from "../lib/reviews/standing.ts";

const parsed = parseStanding({
  ok: true,
  rank: 3,
  total: 12,
  score: 108,
  completed: 4,
  bp140: true,
  bp130: true,
  bp120: true,
  tg150: true,
  ldl100: true,
  ldl70: true,
  ldl55: false,
  apob100: true,
  apob70: true,
  apob55: false,
});

assert.ok(parsed);
assert.deepEqual(
  standingGoals(parsed).map((goal) => goal.label),
  [
    "BP < 140/90",
    "BP < 130/80",
    "BP < 120/70",
    "TG < 150",
    "LDL < 100",
    "LDL < 70",
    "LDL < 55",
    "ApoB < 100",
    "ApoB < 70",
    "ApoB < 55",
  ],
);

assert.equal(standingGoals(parsed).filter((goal) => goal.earned).length, 8);
assert.equal(
  parseStanding({
    ok: true,
    rank: 1,
    total: 9,
    score: 140,
    completed: 6,
    bp140: false,
    bp130: true,
    bp120: false,
    tg150: false,
    ldl100: true,
    ldl70: false,
    ldl55: false,
    apob100: false,
    apob70: false,
    apob55: false,
  }),
  null,
);

assert.equal(
  parseStanding({
    ok: true,
    rank: 2,
    total: 9,
    score: 132,
    completed: 5,
    bp140: true,
    bp130: true,
    bp120: false,
    tg150: false,
    ldl100: true,
    ldl70: true,
    ldl55: true,
    apob100: false,
    apob70: false,
    apob55: true,
  }),
  null,
);

console.log("standing checks passed");
