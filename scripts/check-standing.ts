import assert from "node:assert/strict";

import { parseStanding, sharedProofDays, sharedRankPoints } from "../lib/reviews/standing.ts";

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

const unrankedWithPoints = parseStanding({
  ok: true,
  rank: null,
  total: 6,
  score: 1,
  completed: 0,
  bp140: false,
  bp130: false,
  ldl100: false,
  ldl70: false,
  ldl55: false,
});

assert.equal(unrankedWithPoints?.score, 1);
assert.equal(unrankedWithPoints?.rank, null);

assert.equal(
  sharedProofDays([
    { keep_private: false, measured_at: "2026-12-18T21:13:00.000Z" },
    { keep_private: false, measured_at: "2026-12-18T21:13:00.000Z" },
    { keep_private: true, measured_at: "2023-01-01T00:00:00.000Z" },
  ]),
  1,
);
assert.equal(sharedRankPoints(1), 1);
assert.equal(sharedRankPoints(12), 10);

console.log("standing checks passed");
