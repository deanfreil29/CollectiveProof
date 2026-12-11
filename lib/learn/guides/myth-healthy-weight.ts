import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { CIR_2026_LIPIDS_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const mythHealthyWeight: GuideSpec = {
  slug: "myth-healthy-weight-means-healthy-cholesterol",
  title: "A healthy weight does not guarantee healthy cholesterol",
  section: "lifestyle",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "olive-oil-for-butter",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "LDL",
  heroUnit: "",
  heroSide: "is a blood test. Body-mass index is a different measurement.",
  meaningTitle: "Weight and LDL can disagree",
  meaning: [
    `Body-mass index (BMI) estimates weight for height. LDL cholesterol is cholesterol inside apoB particles in blood. People with a BMI in the “healthy” band can have high LDL from diet, an underactive thyroid, inherited familial hypercholesterolemia, or just their liver’s set point. People with a higher BMI can have an LDL already at goal on a statin.`,
    `The [${GUIDELINE_SHORT}](${CIR_2026_LIPIDS_URL}) sets LDL goals from **cardiovascular risk**, not from whether clothes still fit. Weight loss of 5–10% can help triglycerides, blood pressure, and glucose. It is not a substitute for measuring LDL. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Four ways the myth fails",
      id: "weight-myth",
      lede: "A tape measure does not read a lipid panel.",
      cards: [
        {
          title: "Inherited high LDL",
          body: "Familial hypercholesterolemia can keep LDL very high from childhood at any body size. See [How LDL leads to plaque](/learn/how-ldl-leads-to-plaque-in-your-arteries).",
          graphic: "plaque",
        },
        {
          title: "Thin and high saturated fat",
          body: "Butter, coconut oil, and fatty meat still raise LDL when BMI is 22. See [Lowering saturated fat](/learn/lowering-saturated-fat-what-takes-its-place).",
          graphic: "salt",
        },
        {
          title: "Weight loss and triglycerides",
          body: "Losing 5–10% of weight often helps triglycerides more than LDL. Recheck the panel instead of assuming both moved.",
          graphic: "snapshot",
        },
        {
          title: "The goal is still a number",
          body: "Under 100, 70, or 55 mg/dL depends on risk in the 2026 US lipid guideline, not on a clothing size.",
          graphic: "office",
        },
      ],
    },
    {
      type: "callout",
      title: "Keep taking prescribed medicines",
      id: "weight-meds",
      kind: "green",
      paragraphs: [
        `Do not stop a statin because the scale moved. Ask before any change. For triglycerides, see [Understanding triglycerides](/learn/understanding-triglycerides).`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "weight-questions",
      items: [
        "Is my LDL at the goal for my risk, regardless of weight?",
        "Should we check ApoB, non-HDL, or lipoprotein(a)?",
        "Would a 5–10% weight change be expected to move triglycerides more than LDL?",
        "Could this be familial hypercholesterolemia?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "weight-challenges",
      items: [
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
        { slug: "lose-5-to-10-percent", name: "Lose 5-10% Weight", trials: "triglycerides, BP, glucose" },
        { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% · Chiavaroli et al., 2018" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
  ],
};
