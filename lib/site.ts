export function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");

  if (configured) {
    return configured;
  }

  return process.env.NEXT_PUBLIC_APP_ENV === "live" ? "https://collectiveproof.com" : "http://localhost:3000";
}

export function isLiveApp() {
  return process.env.NEXT_PUBLIC_APP_ENV === "live";
}

export function publicRobots() {
  return isLiveApp() ? { index: true as const, follow: true as const } : { index: false as const, follow: false as const };
}

export const privateRobots = { index: false as const, follow: false as const };
