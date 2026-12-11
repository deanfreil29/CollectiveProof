import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { CARSON_EGGS_URL, SACKS_SATFAT_AHA_URL, UPDATED, ZHONG_EGGS_URL } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const doEggsRaiseCholesterol: GuideSpec = {
  slug: "do-eggs-raise-cholesterol",
  title: "Do eggs raise cholesterol?",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "olive-oil-for-butter",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "Sat fat",
  heroUnit: "",
  heroSide: "usually moves LDL more than the cholesterol inside one egg yolk",
  meaningTitle: "Dietary cholesterol is not the same molecule as LDL-C on a lab slip",
  meaning: [
    `Egg yolks contain **dietary cholesterol**. LDL-C on a blood test is cholesterol packed in particles your liver and intestine make. Eating cholesterol can raise blood LDL in some people (“hyper-responders”) and barely move it in others. For many adults, **saturated fat and the rest of the plate** move LDL more than the yolk itself ([Carson et al., AHA science advisory, Circulation 2020](${CARSON_EGGS_URL}); [Sacks et al., Circulation 2017](${SACKS_SATFAT_AHA_URL})).`,
    `An observational pooling study found that higher egg and dietary-cholesterol intake associated with higher incident cardiovascular disease ([Zhong et al., JAMA 2019](${ZHONG_EGGS_URL})). Association is not a feeding trial. Eggs scrambled with vegetables are a different pattern from eggs with processed meat and butter. People with familial hypercholesterolemia, diabetes, or a very high LDL may get a tighter personal limit. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats overall dietary pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "How to think about the egg, not the slogan",
      id: "eggs-how",
      lede: "The company on the plate is the experiment.",
      cards: [
        {
          title: "Yolk versus bacon",
          body: "Two eggs cooked in olive oil with vegetables is a different saturated-fat load from two eggs with sausage, cheese, and buttered toast.",
          graphic: "produce",
        },
        {
          title: "Hyper-responders exist",
          body: "If your LDL jumped after a yolk-heavy stretch and fell when you cut back, that n-of-1 is useful. Bring both panels.",
          graphic: "snapshot",
        },
        {
          title: "Whites are protein",
          body: "Egg whites have no cholesterol and no fat. They are a practical protein if yolks are being limited for a while.",
          graphic: "salt",
        },
        {
          title: "Not a free food in FH",
          body: "Inherited high LDL is a particle-lifetime problem. Ask before assuming “eggs are fine for everyone.”",
          graphic: "plaque",
        },
      ],
    },
    {
      type: "callout",
      title: "What the two kinds of evidence are saying",
      id: "eggs-evidence",
      kind: "green",
      paragraphs: [
        `Feeding studies and the 2020 AHA advisory treat dietary cholesterol as a smaller average LDL lever than saturated fat ([Carson et al., 2020](${CARSON_EGGS_URL})).`,
        `Zhong and colleagues’ 2019 pooling study is observational and cannot prove that one egg caused the extra events ([Zhong et al., JAMA 2019](${ZHONG_EGGS_URL})). It is a reason not to treat eggs as a health-food unlimited.`,
        `Keep taking prescribed lipid medicines.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "eggs-questions",
      items: [
        "Given my LDL and risk, is a daily egg reasonable?",
        "Should I run a short yolk-on versus yolk-off comparison with two panels?",
        "Is saturated fat on the rest of my breakfast the bigger issue?",
        "Does diabetes or familial hypercholesterolemia change the advice?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "eggs-challenges",
      items: [
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
        { slug: "mediterranean-diet", name: "Mediterranean Diet", trials: "HR 0.69 · PREDIMED 2018" },
        { slug: "add-a-scoop-of-beans", name: "Add a Scoop of Beans", trials: "about 7 mg/dL · Ha et al., 2014" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Carson et al., Dietary cholesterol and cardiovascular risk, Circulation 2020", url: CARSON_EGGS_URL },
    { label: "Zhong et al., Egg and dietary cholesterol intake and CVD, JAMA 2019", url: ZHONG_EGGS_URL },
    { label: "Sacks et al., Dietary fats and cardiovascular disease, Circulation 2017", url: SACKS_SATFAT_AHA_URL },
  ],
};
