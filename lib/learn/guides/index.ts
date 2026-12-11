import { aceInhibitors } from "./ace-inhibitors.ts";
import { alcoholAndBloodPressure } from "./alcohol-and-blood-pressure.ts";
import { arbsExplained } from "./arbs-explained.ts";
import { bpMedicationGuides } from "./bp-medications.ts";
import { cabg } from "./cabg.ts";
import { calciumChannelBlockers } from "./calcium-channel-blockers.ts";
import { carotidEndarterectomy } from "./carotid-endarterectomy.ts";
import { dashStyleEating } from "./dash-style-eating.ts";
import { didYourChallengeWork } from "./did-your-challenge-work.ts";
import { doEggsRaiseCholesterol } from "./do-eggs-raise-cholesterol.ts";
import { doYourOats } from "./do-your-oats.ts";
import { energyDrinks } from "./energy-drinks.ts";
import { ezetimibeExplained } from "./ezetimibe-explained.ts";
import { howLdlLeadsToPlaque } from "./how-ldl-leads-to-plaque.ts";
import { howToSpotLowerSodium } from "./how-to-spot-lower-sodium.ts";
import { intermittentFasting } from "./intermittent-fasting.ts";
import { isPotassiumSalt } from "./is-potassium-salt.ts";
import { ldlApheresis } from "./ldl-apheresis.ts";
import { lipidMedicationGuides } from "./lipid-medications.ts";
import { lowCarbDiet } from "./low-carb-diet.ts";
import { loweringSaturatedFat } from "./lowering-saturated-fat.ts";
import { measuringBpAtHome } from "./measuring-bp-at-home.ts";
import { mediterraneanDiet } from "./mediterranean-diet.ts";
import { mythBpSymptoms } from "./myth-bp-symptoms.ts";
import { mythHealthyWeight } from "./myth-healthy-weight.ts";
import { nonHdlAndApob } from "./non-hdl-and-apob.ts";
import { nutsAndSoy } from "./nuts-and-soy.ts";
import { oliveCanolaCoconut } from "./olive-canola-coconut.ts";
import { otcSupplementGuides } from "./otc-supplements.ts";
import { orderLowerSodiumMeal } from "./order-lower-sodium-meal.ts";
import { padStent } from "./pad-stent.ts";
import { pciStents } from "./pci-stents.ts";
import { plantSterolsAndLdl } from "./plant-sterols-and-ldl.ts";
import { portfolioDiet } from "./portfolio-diet.ts";
import { renalDenervation } from "./renal-denervation.ts";
import { scoopOfBeans } from "./scoop-of-beans.ts";
import { sodiumAndBloodPressure } from "./sodium-and-blood-pressure.ts";
import { solubleFiberAndLdl } from "./soluble-fiber-and-ldl.ts";
import { statinMuscleAches } from "./statin-muscle-aches.ts";
import { strengthTrainingBp } from "./strength-training-bp.ts";
import { takingPsylliumForLdl } from "./taking-psyllium-for-ldl.ts";
import { understandingSystolicDiastolic } from "./understanding-systolic-diastolic.ts";
import { understandingTriglycerides } from "./understanding-triglycerides.ts";
import { walkingForBloodPressure } from "./walking-for-blood-pressure.ts";
import { whatBpNumbersMean } from "./what-bp-numbers-mean.ts";
import { whyFrenchPressCoffee } from "./why-french-press-coffee.ts";
import { yourLipidPanel } from "./your-lipid-panel.ts";
import type { GuideSpec } from "./types.ts";

const guides: Record<string, GuideSpec> = Object.fromEntries(
  [
    howLdlLeadsToPlaque,
    yourLipidPanel,
    whatBpNumbersMean,
    measuringBpAtHome,
    sodiumAndBloodPressure,
    howToSpotLowerSodium,
    isPotassiumSalt,
    dashStyleEating,
    orderLowerSodiumMeal,
    walkingForBloodPressure,
    strengthTrainingBp,
    alcoholAndBloodPressure,
    solubleFiberAndLdl,
    takingPsylliumForLdl,
    doYourOats,
    scoopOfBeans,
    loweringSaturatedFat,
    oliveCanolaCoconut,
    whyFrenchPressCoffee,
    nutsAndSoy,
    plantSterolsAndLdl,
    portfolioDiet,
    didYourChallengeWork,
    understandingSystolicDiastolic,
    mythBpSymptoms,
    mythHealthyWeight,
    nonHdlAndApob,
    understandingTriglycerides,
    doEggsRaiseCholesterol,
    aceInhibitors,
    arbsExplained,
    calciumChannelBlockers,
    ezetimibeExplained,
    statinMuscleAches,
    mediterraneanDiet,
    intermittentFasting,
    lowCarbDiet,
    energyDrinks,
    pciStents,
    cabg,
    carotidEndarterectomy,
    padStent,
    renalDenervation,
    ldlApheresis,
    ...bpMedicationGuides,
    ...lipidMedicationGuides,
    ...otcSupplementGuides,
  ].map((guide) => [guide.slug, guide]),
);

export function guideForSlug(slug: string): GuideSpec | null {
  return guides[slug] ?? null;
}

export function allGuides(): GuideSpec[] {
  return Object.values(guides);
}

const namedExplained = new Set(["aliskiren-explained", "ezetimibe-explained", "niacin-explained"]);

export function namedMedicationGuides(): GuideSpec[] {
  return allGuides().filter((guide) => {
    if (guide.section !== "medications") {
      return false;
    }

    if (guide.slug === "statin-muscle-aches" || guide.slug.includes("-and-")) {
      return false;
    }

    if (guide.slug.endsWith("-explained")) {
      return namedExplained.has(guide.slug);
    }

    return true;
  });
}

export { otcSupplementGuides } from "./otc-supplements.ts";
export type { GuideSpec } from "./types.ts";
