import { callSeason, readJson, textValue } from "@/lib/seasons/call";

export async function POST(request: Request) {
  const body = await readJson(request);
  return callSeason("leave_season", { p_slug: textValue(body.slug) });
}
