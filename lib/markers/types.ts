import type { ScaleBand } from "@/components/ldl/band-scale";

export type MarkerId = "tg" | "apob" | "hdl" | "lpa";

export type MarkerUnit = {
  id: string;
  label: string;
  min: number;
  max: number;
};

export type MarkerBand = ScaleBand & {
  name: string;
};

export type MarkerGoal = {
  goal: string;
  who: string;
};

export type MarkerRow = {
  change: string;
  trialDrop: string;
  expected: (value: number) => string;
  /** False when the expected cell does not need a personal number. */
  needsValue?: boolean;
};

export type MarkerChallenge = {
  slug: string;
  name: string;
  trials: string;
};

export type MarkerLimit = {
  title: string;
  text: string;
  art: "snapshot" | "calculated" | "lipoprotein" | "plaque";
};

export type MarkerSource = {
  label: string;
  url: string;
};

export type MarkerSpec = {
  id: MarkerId;
  path: `/${string}`;
  shortName: string;
  fullName: string;
  noun: string;
  jsonLdAbout: string;
  description: string;
  titleGeneric: string;
  titleVerb: string;
  units: MarkerUnit[];
  defaultUnit: string;
  conversionNote: string;
  logMetric: "triglycerides" | "hdl" | "apob" | null;
  scaleMin: number;
  scaleMax: number;
  ticks: number[];
  bands: MarkerBand[];
  genericMeaning: string;
  meaningFor: (value: number) => string;
  genericQuestions: string[];
  questionsFor: (value: number) => string[];
  goalsTitle: string;
  goalsLede?: string;
  goalColumn: string;
  resultColumn: string;
  goals: MarkerGoal[];
  goalResult: (goal: MarkerGoal, value: number | null) => string;
  lifestyleTitle: (value: number | null) => string;
  lifestyleLede: string;
  lifestyleRows: MarkerRow[];
  lifestyleSummary: (value: number) => string | null;
  medicineTitle: string;
  medicineLede: string;
  medicineNote: string;
  medicineRows: MarkerRow[];
  longerTitle: string;
  longerGeneric: string;
  longerFor: (value: number) => string;
  calloutTitle: string;
  calloutAlways: boolean;
  calloutShowWhen: (value: number) => boolean;
  calloutLead: (value: number | null) => string | null;
  calloutBody: string[];
  calloutList?: string[];
  limitsTitle: string;
  limits: MarkerLimit[];
  challenges: MarkerChallenge[];
  compareMean: number;
  compareSd: number;
  compareMin: number;
  compareMax: number;
  compareLabels: number[];
  compareUnmarked: string;
  compareSourceLabel: string;
  compareSourceUrl: string;
  percentilePoints: readonly { value: number; percent: number }[];
  compareHigherIs: "risk" | "marker";
  secondary: (value: number, unitId: string) => string | null;
  sources: MarkerSource[];
};
