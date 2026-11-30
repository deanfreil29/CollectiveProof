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

  if (!/^\/(missions|learn|reviews)(\/[a-z0-9-]+)*\/?$/.test(pathname)) {
    return null;
  }

  return path;
}
