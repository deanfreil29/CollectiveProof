const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,80}$/;

/** Site token from Cloudflare Web Analytics → Manage site. Empty until that token is set. */
export function webAnalyticsToken() {
  const raw = process.env.CF_WEB_ANALYTICS_TOKEN?.trim() ?? "";
  return TOKEN_PATTERN.test(raw) ? raw : "";
}
