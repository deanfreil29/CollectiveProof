import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  BP_VALUE_PATH,
  LDL_VALUE_PATH,
  analyticsPathname,
  rewriteHealthUrlString,
  sanitizeRumPayload,
} from "../lib/analytics/path.ts";

assert.equal(analyticsPathname("/ldl/145"), LDL_VALUE_PATH);
assert.equal(analyticsPathname("/ldl/71/"), LDL_VALUE_PATH);
assert.equal(analyticsPathname("/ldl/high"), "/ldl/high");
assert.equal(analyticsPathname("/ldl"), "/ldl");
assert.equal(analyticsPathname("/bp/137"), BP_VALUE_PATH);
assert.equal(analyticsPathname("/bp/stage-1"), "/bp/stage-1");
assert.equal(analyticsPathname("/hdl"), "/hdl");
assert.equal(analyticsPathname("/missions/log"), "/missions/log");

assert.equal(rewriteHealthUrlString("https://collectiveproof.com/ldl/190"), `https://collectiveproof.com${LDL_VALUE_PATH}`);
assert.equal(rewriteHealthUrlString("https://collectiveproof.com/bp/180"), `https://collectiveproof.com${BP_VALUE_PATH}`);
assert.equal(rewriteHealthUrlString("/ldl/145?utm=1"), `${LDL_VALUE_PATH}?utm=1`);
assert.equal(rewriteHealthUrlString("/login?next=/ldl/145"), `/login?next=${LDL_VALUE_PATH}`);
assert.equal(rewriteHealthUrlString("/missions?view=find"), "/missions?view=find");

const rum = sanitizeRumPayload({
  pageloadId: "abc",
  versions: { js: "2026.10.1" },
  location: "https://collectiveproof.com/ldl/145",
  referrer: "https://collectiveproof.com/bp/137",
});

assert.equal((rum as { location: string }).location, `https://collectiveproof.com${LDL_VALUE_PATH}`);
assert.equal((rum as { referrer: string }).referrer, `https://collectiveproof.com${BP_VALUE_PATH}`);

assert.deepEqual(
  sanitizeRumPayload({ hello: "/ldl/145" }),
  { hello: "/ldl/145" },
);

const snippet = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../public/cp-web-analytics.js"), "utf8");
assert.match(snippet, new RegExp(LDL_VALUE_PATH.replace("[", "\\[").replace("]", "\\]")));
assert.match(snippet, new RegExp(BP_VALUE_PATH.replace("[", "\\[").replace("]", "\\]")));
assert.match(snippet, /static\.cloudflareinsights\.com\/beacon\.min\.js/);

console.log("analytics path checks passed");
