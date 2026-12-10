import { callSeason, readJson, textValue } from "@/lib/seasons/call";

export async function POST(request: Request) {
  const body = await readJson(request);
  return callSeason("staff_clear_season_outlier", { p_entry_id: textValue(body.entryId) });
}
