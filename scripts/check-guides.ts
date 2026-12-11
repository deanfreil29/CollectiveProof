import assert from "node:assert/strict";

import { BPLTTC_HR_PER_5, CTT_RATE_RATIO, bplttcFewerPercent, cttFewerPercent } from "../lib/learn/guides/math.ts";

assert.equal(CTT_RATE_RATIO, 0.78);
assert.equal(cttFewerPercent(1), 22);
assert.equal(cttFewerPercent(2), 39);
assert.equal(cttFewerPercent(3), 53);
assert.equal(cttFewerPercent(0), 0);
assert.equal(BPLTTC_HR_PER_5, 0.91);
assert.equal(bplttcFewerPercent(5), 9);
assert.equal(bplttcFewerPercent(10), 17);
assert.equal(bplttcFewerPercent(15), 25);
assert.equal(Math.round((2.1 + 4.6) * 10) / 10, 6.7);
assert.equal(Math.round((1 - 0.86) * 100), 14);
assert.equal(480 * 2, 960);
assert.equal(290 * 2, 580);
assert.equal(960 - 580, 380);
assert.equal(Math.round(0.05 * 2300), 115);
assert.equal(Math.round(0.2 * 2300), 460);
assert.equal(Math.round(0.17 * 38.67), 7);
assert.equal(Math.round(0.25 * 38.67), 10);
assert.equal(Math.round(0.2 * 38.67), 8);
assert.equal(Math.round((3.4 * 3) * 10) / 10, 10.2);
assert.equal(Math.round((15.9 - 9.8) * 10) / 10, 6.1);
assert.equal(26 - 9, 17);
assert.equal(Math.round((1 - 0.936) * 1000) / 10, 6.4);
assert.equal(Math.round((9.4 - 4.6) * 10) / 10, 4.8);
assert.equal(142 - 136, 6);
assert.equal(148 - 72, 76);
assert.equal(1200 - 640, 560);

console.log("guide checks passed");
