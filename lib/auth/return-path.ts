import { SEASONS_VISIBLE } from "@/lib/seasons/visible";

export function safeReturnPath(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const path = value.trim();

  if (
    path.length > 200 ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\") ||
    path.includes("://") ||
    path.includes("..")
  ) {
    return null;
  }

  const pathname = path.split(/[?#]/)[0] ?? "";

  if (!/^\/(missions|learn|reviews|seasons|ldl|bp|tg|apob|hdl|lpa)(\/[a-z0-9-]+)*\/?$/.test(pathname)) {
    return null;
  }

  if (!SEASONS_VISIBLE && pathname.startsWith("/seasons") && pathname !== "/seasons") {
    return null;
  }

  return path;
}
