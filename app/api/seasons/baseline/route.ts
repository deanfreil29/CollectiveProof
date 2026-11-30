import { baselineEntry, callSeason, readJson } from "@/lib/seasons/call";

export async function POST(request: Request) {
  const body = await readJson(request);
  return callSeason("assess_season_baseline", {
    p_slug: typeof body.slug === "string" ? body.slug : "",
    p_entry: baselineEntry(body),
  });
}
