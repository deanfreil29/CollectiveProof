import { bpEntry, callSeason, lipidEntry, readJson, saveSeasonPrivacy, sharedEntry } from "@/lib/seasons/call";
import { emailSeasonEntered } from "@/lib/seasons/notify";

export async function POST(request: Request) {
  const body = await readJson(request);
  const slug = typeof body.slug === "string" ? body.slug : "";
  const bloodPressure = body.condition === "blood_pressure";
  const keepPrivate = body.keepPrivate === true;
  const blocked = await saveSeasonPrivacy(slug, keepPrivate);
  if (blocked) return blocked;

  return callSeason(
    bloodPressure ? "register_bp_season" : "register_cholesterol_season",
    {
      p_slug: slug,
      p_entry: bloodPressure
        ? {
            ...bpEntry(body),
            ...sharedEntry(body),
            seen_doctor: body.seenDoctor === true,
            doctor_knows: body.doctorKnows === true,
          }
        : {
            ...lipidEntry(body),
            ...sharedEntry(body),
            acknowledge_high: body.acknowledgeHigh === true,
          },
    },
    async (result, user) => {
      if (keepPrivate) {
        const saved = await saveSeasonPrivacy(slug, true);
        if (saved) {
          const failure = (await saved.json()) as { message?: string };
          return {
            privacySaved: false,
            message:
              typeof failure.message === "string" && failure.message
                ? failure.message
                : "You are entered, but you are still on the public board. Leave the season and sign up again after the privacy update is in place.",
          };
        }
      }

      if (result.alreadyRegistered === true || typeof result.bibNumber !== "number") {
        return;
      }

      const emailed = await emailSeasonEntered({
        email: user.email,
        slug,
        condition: bloodPressure ? "blood_pressure" : "cholesterol",
        bibNumber: result.bibNumber,
      });
      return { emailed };
    },
  );
}
