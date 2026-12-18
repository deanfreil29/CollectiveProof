import assert from "node:assert/strict";

const DEFAULT_SITE = "https://collectiveproof.com";
const PATHS = ["/", "/missions", "/ldl/145", "/bp/185"];
const BLOCKED = ["static.cloudflareinsights.com", "beacon.min.js", "data-cf-beacon", "/cdn-cgi/rum"];

const site = (process.env.CHECK_SITE_URL ?? DEFAULT_SITE).replace(/\/$/, "");

const pages = await Promise.all(
  PATHS.map(async (path) => {
    const url = `${site}${path}`;
    const response = await fetch(url, { redirect: "follow", headers: { accept: "text/html" } });
    const html = await response.text();
    return { url, ok: response.ok, html };
  }),
);

for (const page of pages) {
  assert.equal(page.ok, true, `${page.url} did not load`);

  for (const marker of BLOCKED) {
    assert.equal(
      page.html.toLowerCase().includes(marker.toLowerCase()),
      false,
      `${page.url} contains ${marker}`,
    );
  }
}

console.log(`live analytics check passed for ${site}`);
