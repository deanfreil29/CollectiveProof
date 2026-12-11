import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { ESTRUCH_PREDIMED_URL, MARTINEZ_GONZALEZ_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const mediterraneanDiet: GuideSpec = {
  slug: "mediterranean-diet-and-heart-risk",
  title: "Mediterranean eating and heart risk",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "mediterranean-diet",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "30%",
  heroUnit: "",
  heroSide: "relative drop in major cardiovascular events with a Mediterranean pattern plus extra-virgin olive oil versus a reduced-fat control in PREDIMED",
  meaningTitle: "A pattern of olive oil, plants, and fish — not a pasta slogan",
  meaning: [
    `A Mediterranean-style pattern is extra-virgin olive oil as the main fat, daily vegetables and fruit, legumes, nuts, fish, and modest dairy, with little processed meat and pastry. In the republished PREDIMED trial, people at high risk who had not yet had a heart attack were assigned to that pattern plus extra-virgin olive oil, the same pattern plus mixed nuts, or a reduced-fat control. The olive-oil arm’s hazard ratio for heart attack, stroke, or cardiovascular death was **0.69**; the nuts arm was **0.72** ([Estruch et al., NEJM 2018](${ESTRUCH_PREDIMED_URL})). 1 − 0.69 is about a **30%** relative drop.`,
    `The original 2013 paper was retracted and republished with corrected randomization. The direction of benefit held. This is still a food-pattern trial in a Spanish high-risk group, not a license to drink oil. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) treats unsaturated oils and a plant-forward pattern as part of lipid care. Number look-up: [the LDL page](/ldl). Cooking-fat detail: [Olive, canola, or coconut](/learn/olive-canola-or-coconut-pick-a-cooking-fat-for-the-job).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What actually showed up on the PREDIMED table",
      id: "med-plate",
      lede: "You do not need a ticket to the Mediterranean. You do need the fats and plants to change.",
      cards: [
        {
          title: "Extra-virgin olive oil",
          body: "The trial supplemented with extra-virgin oil and used it in place of butter and spreading fats. Adding oil on top of butter is not the protocol.",
          graphic: "produce",
        },
        {
          title: "Nuts, not pastry",
          body: "The second intervention arm used mixed nuts (walnuts, almonds, hazelnuts). Salted cocktail mix is a different snack.",
          graphic: "snapshot",
        },
        {
          title: "Fish, legumes, vegetables",
          body: "The pattern is plant-heavy with fish. It is not a meat-and-cheese board with a side salad.",
          graphic: "salt",
        },
        {
          title: "Wine was not the intervention",
          body: "Some participants drank wine with meals. That is not a reason to start drinking. See [Alcohol and blood pressure](/learn/alcohol-and-blood-pressure-what-changes-when-you-cut-back).",
          graphic: "office",
        },
      ],
    },
    {
      type: "chart",
      title: "PREDIMED primary events versus reduced-fat control",
      id: "med-chart",
      lede: "Relative remaining risk of heart attack, stroke, or cardiovascular death.",
      chart: {
        aria: "Bar chart of remaining PREDIMED events: 100 percent in the reduced-fat control, 69 percent with Mediterranean diet plus extra-virgin olive oil, 72 percent with Mediterranean diet plus nuts.",
        unit: "% remaining major CVD events vs control",
        max: 100,
        bars: [
          { label: "Reduced-fat control", value: 100, display: "100%" },
          { label: "Med + EVOO", value: 69, display: "69%" },
          { label: "Med + nuts", value: 72, display: "72%" },
        ],
        footnote: `[Estruch et al., NEJM 2018](${ESTRUCH_PREDIMED_URL}). Hazard ratios 0.69 and 0.72. Republished after the 2013 retraction.`,
      },
    },
    {
      type: "callout",
      title: "Keep taking prescribed medicines",
      id: "med-meds",
      kind: "green",
      paragraphs: [
        `PREDIMED was on top of usual care, not instead of statins. A pattern change does not replace a drug you were told to take.`,
        `Background on the pattern: [Martínez-González et al., Circulation 2015](${MARTINEZ_GONZALEZ_URL}).`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "med-questions",
      items: [
        "Is a Mediterranean pattern a sensible first food change for my LDL and blood pressure?",
        "Should I start with olive oil, nuts, or both?",
        "How does this sit next to DASH if my blood pressure is the main issue?",
        "When should we recheck lipids and home pressure?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "med-challenges",
      items: [
        { slug: "mediterranean-diet", name: "Mediterranean Diet", trials: "HR 0.69 · PREDIMED 2018" },
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
        { slug: "handful-of-nuts-daily", name: "Handful of Nuts Daily", trials: "about 5 mg/dL · Del Gobbo et al., 2015" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Estruch et al., PREDIMED, N Engl J Med 2018", url: ESTRUCH_PREDIMED_URL },
    { label: "Martínez-González et al., Mediterranean diet and cardiovascular health, Circulation 2015", url: MARTINEZ_GONZALEZ_URL },
  ],
};
