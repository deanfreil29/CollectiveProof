import { baselineEntry, callSeason, readJson, stringList, textValue } from "@/lib/seasons/call";

export async function POST(request: Request) {
  const body = await readJson(request);
  return callSeason("register_cholesterol_season", {
    p_slug: typeof body.slug === "string" ? body.slug : "",
    p_entry: {
      ...baselineEntry(body),
      acknowledge_high: body.acknowledgeHigh === true,
      meds: stringList(body.meds),
      personal_goal: textValue(body.personalGoal),
      mission_ids: stringList(body.missionIds),
    },
  });
}
