import assert from "node:assert/strict";

import { isAtLeast18, parseIsoDate } from "../lib/auth/age.ts";

const today = new Date(Date.UTC(2026, 10, 23));

assert.equal(isAtLeast18("2008-11-23", today), true);
assert.equal(isAtLeast18("2008-11-22", today), true);
assert.equal(isAtLeast18("2008-11-24", today), false);
assert.equal(isAtLeast18("2010-06-01", today), false);
assert.equal(isAtLeast18("1900-01-01", today), true);
assert.equal(isAtLeast18("1899-12-31", today), false);
assert.equal(isAtLeast18("2008-02-31", today), false);
assert.equal(isAtLeast18("2008-13-01", today), false);
assert.equal(isAtLeast18("", today), false);
assert.equal(parseIsoDate("2008-02-31"), null);

console.log("age checks passed");
