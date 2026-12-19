import assert from "node:assert/strict";

import { formatDobTyping, isAtLeast18, parseDobInput, parseIsoDate, typedDateValue } from "../lib/auth/age.ts";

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
assert.equal(formatDobTyping("12031990"), "12/03/1990");
assert.equal(formatDobTyping("12/03/1990"), "12/03/1990");
assert.equal(formatDobTyping("12a03"), "12/03");
assert.equal(formatDobTyping("2"), "02");
assert.equal(formatDobTyping("22"), "02");
assert.equal(formatDobTyping("22221988"), "02/22/1988");
assert.equal(formatDobTyping("22/22/1988"), "02/22/1988");
assert.equal(formatDobTyping("13"), "12");
assert.equal(formatDobTyping("00"), "0");
assert.equal(formatDobTyping("1"), "1");
assert.equal(parseDobInput("12/03/1990"), "1990-12-03");
assert.equal(parseDobInput("12031990"), "1990-12-03");
assert.equal(parseDobInput("1990-12-03"), "1990-12-03");
assert.equal(parseDobInput("02/31/1990"), null);
assert.equal(parseDobInput("13/01/1990"), null);
assert.equal(typedDateValue("2026-06-15"), "06/15/2026");
assert.equal(typedDateValue("06/15/2026"), "06/15/2026");

console.log("age checks passed");
