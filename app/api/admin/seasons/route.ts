import { callSeason, readJson, textValue } from "@/lib/seasons/call";

export async function POST(request: Request) {
  const body = await readJson(request);
  return callSeason("create_season", {
    p_season: {
      slug: textValue(body.slug),
      name: textValue(body.name),
      registration_opens: textValue(body.registrationOpens),
      starts_on: textValue(body.startsOn),
      ends_on: textValue(body.endsOn),
      ldl_finish_window_start: textValue(body.ldlFinishWindowStart),
      ldl_finish_window_end: textValue(body.ldlFinishWindowEnd),
      official_results_on: textValue(body.officialResultsOn),
    },
  });
}
