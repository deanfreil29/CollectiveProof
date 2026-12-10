import { bpEntry, callSeason, readJson } from "@/lib/seasons/call";

export async function POST(request: Request) {
  const body = await readJson(request);
  return callSeason("assess_season_bp", {
    p_slug: typeof body.slug === "string" ? body.slug : "",
    p_entry: bpEntry(body),
  });
}
