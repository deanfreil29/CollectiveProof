import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { GE_DIETS_URL, SACKS_SATFAT_AHA_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const lowCarbDiet: GuideSpec = {
  slug: "low-carb-diets-ldl-and-blood-pressure",
  title: "Low-carb diets, LDL, and blood pressure",
  section: "diet",
  condition: null,
  actionType: "start_mission",
  actionTarget: "olive-oil-for-butter",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "LDL",
  heroUnit: "",
  heroSide: "can rise on a very low-carb pattern if saturated fat takes the place of the carbs you cut",
  meaningTitle: "What replaces the carbohydrate is the lipid experiment",
  meaning: [
    `Low-carbohydrate eating ranges from modestly fewer starches to ketogenic patterns with very little carbohydrate. Weight and triglycerides often fall. **LDL can stay the same, fall, or jump**, depending on whether the missing carbs are replaced by unsaturated fat and plants or by butter, fatty meat, and coconut oil. The [2017 AHA advisory](${SACKS_SATFAT_AHA_URL}) still treats that saturated-fat swap as an LDL-raising move.`,
    `A network meta-analysis of named diet programs found modest blood-pressure and weight differences at 6 months that mostly faded by 12 months; no pattern was a clear winner for long-term lipids ([Ge et al., BMJ 2020](${GE_DIETS_URL})). The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still sets LDL goals from risk, not from whether you are “in ketosis.” Number look-up: [the LDL page](/ldl) and [triglycerides](/tg).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Two low-carb plates that are not the same trial",
      id: "lowcarb-plates",
      lede: "Fish, olive oil, and vegetables with fewer refined starches is not a bacon-and-butter ketogenic plate.",
      cards: [
        {
          title: "Triglycerides often improve",
          body: "Cutting sugar-sweetened drinks and refined starch often lowers triglycerides. That can be useful. Recheck the panel instead of assuming LDL moved with them.",
          graphic: "snapshot",
        },
        {
          title: "Saturated fat can lift LDL",
          body: "If the new calories are cheese, fatty red meat, and coconut oil, LDL may rise even as the scale falls. See [Lowering saturated fat](/learn/lowering-saturated-fat-what-takes-its-place).",
          graphic: "salt",
        },
        {
          title: "Fiber can disappear",
          body: "Beans, oats, and fruit are carbohydrate foods with LDL trials. Dropping them to “stay low carb” trades away [soluble fiber](/learn/soluble-fiber-and-ldl).",
          graphic: "produce",
        },
        {
          title: "Medicines and ketones",
          body: "SGLT2 inhibitors, insulin, and some diuretics need a clinician’s plan before a ketogenic stretch. This is not a DIY hospital-avoidance diet.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "callout",
      title: "Recheck LDL after a big pattern change",
      id: "lowcarb-recheck",
      kind: "green",
      paragraphs: [
        `A 5–10% weight loss can help blood pressure and triglycerides even if LDL does not fall. That is still worth measuring, not assuming.`,
        `Keep taking prescribed lipid and blood-pressure medicines.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "lowcarb-questions",
      items: [
        "If I cut carbohydrates, what should replace them so LDL does not rise?",
        "When should we recheck the lipid panel after a pattern change?",
        "Are any of my medicines unsafe with ketogenic eating?",
        "Would a Mediterranean or DASH pattern meet the same goals with less LDL risk?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "lowcarb-challenges",
      items: [
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
        { slug: "mediterranean-diet", name: "Mediterranean Diet", trials: "HR 0.69 · PREDIMED 2018" },
        { slug: "avoid-sugar-sweetened-drinks", name: "Avoid Sugar-Sweetened Drinks", trials: "triglycerides from added sugar" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Ge et al., Comparison of dietary macronutrient patterns, BMJ 2020", url: GE_DIETS_URL },
    { label: "Sacks et al., Dietary fats and cardiovascular disease, Circulation 2017", url: SACKS_SATFAT_AHA_URL },
  ],
};
