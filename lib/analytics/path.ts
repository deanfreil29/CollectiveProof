/** Path Cloudflare Web Analytics would otherwise store with a personal LDL or BP number. */

export const LDL_VALUE_PATH = "/ldl/[value]";
export const BP_VALUE_PATH = "/bp/[value]";

const LDL_NUMBER = /^\/ldl\/\d+$/;
const BP_NUMBER = /^\/bp\/\d+$/;
const LDL_IN_STRING = /\/ldl\/\d+(?=\/|$|[?#])/g;
const BP_IN_STRING = /\/bp\/\d+(?=\/|$|[?#])/g;

export function analyticsPathname(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "") || "/";

  if (LDL_NUMBER.test(trimmed)) {
    return LDL_VALUE_PATH;
  }

  if (BP_NUMBER.test(trimmed)) {
    return BP_VALUE_PATH;
  }

  return pathname;
}

export function rewriteHealthUrlString(raw: string): string {
  const trimmed = raw.trim();

  if (!trimmed) {
    return raw;
  }

  try {
    if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
      const url = new URL(trimmed);
      url.pathname = analyticsPathname(url.pathname);
      return url.toString();
    }
  } catch {
    // Fall through to a string replace.
  }

  if (trimmed.startsWith("/")) {
    const cut = trimmed.search(/[?#]/);
    const path = cut === -1 ? trimmed : trimmed.slice(0, cut);
    const rest = cut === -1 ? "" : trimmed.slice(cut);
    return analyticsPathname(path) + rest.replace(LDL_IN_STRING, LDL_VALUE_PATH).replace(BP_IN_STRING, BP_VALUE_PATH);
  }

  return raw.replace(LDL_IN_STRING, LDL_VALUE_PATH).replace(BP_IN_STRING, BP_VALUE_PATH);
}

export function isRumPayload(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const payload = value as Record<string, unknown>;
  return typeof payload.pageloadId === "string" && payload.versions != null && typeof payload.versions === "object";
}

export function rewriteHealthUrls(value: unknown): unknown {
  if (typeof value === "string") {
    return rewriteHealthUrlString(value);
  }

  if (Array.isArray(value)) {
    return value.map(rewriteHealthUrls);
  }

  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};

    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      out[key] = rewriteHealthUrls(item);
    }

    return out;
  }

  return value;
}

export function sanitizeRumPayload(value: unknown): unknown {
  return isRumPayload(value) ? rewriteHealthUrls(value) : value;
}
