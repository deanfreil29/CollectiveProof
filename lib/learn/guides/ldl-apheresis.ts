import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { LDL_APHERESIS_URL, TESLA_HOFH_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const ldlApheresis: GuideSpec = {
  slug: "ldl-apheresis-and-plasmapheresis",
  title: "LDL apheresis and plasmapheresis",
  section: "procedures",
  condition: "cholesterol",
  actionType: "see_reviews",
  actionTarget: "item/pcsk9-inhibitor",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies. This is not a referral.`,
  heroValue: "FH",
  heroUnit: "",
  heroSide: "familial hypercholesterolemia. LDL apheresis is a repeating procedure for people whose LDL stays extreme on maximal drugs.",
  meaningTitle: "Filtering apoB particles out of blood, then putting the blood back",
  meaning: [
    `**Plasmapheresis** removes plasma and returns blood cells. **LDL apheresis** is a more selective extra-corporeal circuit that pulls LDL (and often Lp(a)) out of plasma and returns the rest. Sessions typically last a couple of hours, every week or two. LDL plunges the day of treatment and then climbs until the next session. The time-averaged LDL is what clinicians watch.`,
    `This is not a wellness “blood cleanse.” It is used for **homozygous familial hypercholesterolemia** and for some people with heterozygous FH or very high Lp(a) who still have events or extreme LDL on maximal therapy, including PCSK9 inhibitors. A 2000 Lancet review of familial hypercholesterolemia described how extra-corporeal removal fits when drugs are not enough ([Thompson, Lancet 2000](${LDL_APHERESIS_URL}) — classic clinical context). Modern drug trials in homozygous FH, such as evolocumab in TESLA, show injections can cut LDL further and sometimes reduce apheresis frequency ([Raal / Hauser et al., NEJM 2017](${TESLA_HOFH_URL})). The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still starts with drugs. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What a session is like, and what it is not",
      id: "aph-what",
      lede: "You leave with lower LDL the same day. You do not leave cured.",
      cards: [
        {
          title: "A repeating circuit",
          body: "Needles or a fistula, a machine, and a few hours. Access problems, low blood pressure during the run, and iron loss are practical issues.",
          graphic: "travel",
        },
        {
          title: "Rebound by the next visit",
          body: "LDL is not deleted from the liver’s production. The curve between sessions is why frequency matters.",
          graphic: "snapshot",
        },
        {
          title: "Drugs first, including PCSK9",
          body: "Statins, ezetimibe, PCSK9 antibodies, inclisiran, lomitapide, evinacumab, and bempedoic acid may all be tried before, or with, apheresis.",
          graphic: "office",
        },
        {
          title: "Not the same as donation",
          body: "Therapeutic apheresis is a prescribed procedure in a lipid or nephrology unit. It is not a spa plasma exchange.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "callout",
      title: "Keep taking prescribed medicines",
      id: "aph-meds",
      kind: "green",
      paragraphs: [
        `Stopping a statin because “the machine takes it out” lets production rebound faster. Ask the lipid clinic how medicines and session timing fit together.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "aph-questions",
      items: [
        "Is my diagnosis homozygous FH, severe heterozygous FH, or high Lp(a) with events?",
        "Have we maximized drugs, including PCSK9-pathway therapy?",
        "What time-averaged LDL are we aiming for between sessions?",
        "Could a newer drug cut how often I need apheresis?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Thompson, Familial hypercholesterolaemia (clinical context including extra-corporeal removal), Lancet 2000", url: LDL_APHERESIS_URL },
    { label: "Raal et al., Evolocumab in homozygous FH (TESLA), N Engl J Med 2017", url: TESLA_HOFH_URL },
  ],
};
