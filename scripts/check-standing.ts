import assert from "node:assert/strict";

import { parseStanding } from "../lib/reviews/standing.ts";

const ranked = parseStanding({
  ok: true,
  rank: 2,
  total: 10,
  score: 40,
  completed: 1,
  bp140: true,
  bp130: false,
  ldl100: true,
  ldl70: false,
  ldl55: false,
  tg150: false,
  apob100: false,
  apob80: false,
  apob65: false,
});

assert.equal(ranked?.leaderboardOptOut, false);
assert.equal(ranked?.rank, 2);

const optedOut = parseStanding({
  ok: true,
  rank: null,
  total: 10,
  score: 40,
  completed: 1,
  bp140: true,
  bp130: false,
  ldl100: true,
  ldl70: false,
  ldl55: false,
  tg150: false,
  apob100: false,
  apob80: false,
  apob65: false,
  leaderboardOptOut: true,
});

assert.equal(optedOut?.leaderboardOptOut, true);
assert.equal(optedOut?.rank, null);
assert.equal(optedOut?.score, 40);

const invalidOptOutRank = parseStanding({
  ok: true,
  rank: 2,
  total: 10,
  score: 40,
  completed: 1,
  bp140: true,
  bp130: false,
  ldl100: true,
  ldl70: false,
  ldl55: false,
  leaderboardOptOut: true,
});

assert.equal(invalidOptOutRank, null);

console.log("standing checks passed");
