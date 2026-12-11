import type { LearnSection } from "../types.ts";

export type GuideSource = {
  label: string;
  url: string;
};

export type GuideTable = {
  columns: string[];
  rows: string[][];
  footnote?: string;
};

export type GuideBar = {
  label: string;
  value: number;
  display: string;
};

export type GuideChart = {
  aria: string;
  unit: string;
  max: number;
  bars: GuideBar[];
  footnote?: string;
};

export type GuideStackSegment = {
  id: string;
  label: string;
  value: number;
  display: string;
  tone: string;
};

export type GuideStack = {
  aria: string;
  totalLabel: string;
  totalDisplay: string;
  segments: GuideStackSegment[];
  footnote?: string;
};

export type GuideCard = {
  title: string;
  body: string;
  graphic:
    | "travel"
    | "enter"
    | "plaque"
    | "clot"
    | "systolic"
    | "diastolic"
    | "snapshot"
    | "organ"
    | "cuff"
    | "office"
    | "rest"
    | "salt"
    | "produce";
};

export type GuideChallenge = {
  slug: string;
  name: string;
  trials: string;
};

export type GuidePhoto = {
  src: string;
  alt: string;
  caption: string;
};

export type GuideBlock =
  | { type: "prose"; paragraphs: string[] }
  | { type: "table"; title: string; id: string; lede?: string; table: GuideTable }
  | { type: "chart"; title: string; id: string; lede?: string; chart: GuideChart }
  | { type: "cards"; title: string; id: string; lede?: string; cards: GuideCard[] }
  | { type: "photo"; photo: GuidePhoto }
  | { type: "scale"; title: string; id: string; lede?: string; value?: number; currentId?: string; kind?: "ldl" | "bp" }
  | { type: "compare"; title: string; id: string; lead: string; note: string; value?: number; percentile?: number; kind?: "ldl" | "bp" }
  | { type: "stack"; title: string; id: string; lede?: string; stack: GuideStack }
  | { type: "callout"; title: string; id: string; kind: "green" | "fh"; paragraphs: string[]; bullets?: string[] }
  | { type: "questions"; title: string; id: string; items: string[] }
  | { type: "challenges"; title: string; id: string; items: GuideChallenge[] };

export type GuideSpec = {
  slug: string;
  title: string;
  section: LearnSection;
  condition: "blood_pressure" | "cholesterol" | null;
  actionType: "start_mission" | "see_reviews" | null;
  actionTarget: string | null;
  kicker: string;
  heroValue: string;
  heroUnit: string;
  heroSide: string;
  meaningTitle: string;
  meaning: string[];
  blocks: GuideBlock[];
  sources: GuideSource[];
};
