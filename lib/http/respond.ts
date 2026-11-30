import "server-only";

import { NextResponse } from "next/server";

export function jsonNoStore(
  body: unknown,
  status: number,
  cacheHeaders: Record<string, string> = {},
) {
  const response = NextResponse.json(body, { status });

  for (const [key, value] of Object.entries(cacheHeaders)) {
    response.headers.set(key, value);
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export function redirectNoStore(
  _request: Request,
  path: string,
  cacheHeaders: Record<string, string> = {},
) {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error("Redirect path must stay on this site");
  }

  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: path },
  });

  for (const [key, value] of Object.entries(cacheHeaders)) {
    response.headers.set(key, value);
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
