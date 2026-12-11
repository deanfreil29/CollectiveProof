import { learnSections } from "./types";

export const SCIENCE_PAGES = [
  {
    id: "bp",
    href: "/bp",
    title: "Blood pressure",
    blurb: "What a reading means, the guideline goals, and what typically lowers it.",
  },
  {
    id: "ldl",
    href: "/ldl",
    title: "LDL",
    blurb: "What an LDL number means, the guideline goals, and what typically lowers it.",
  },
  {
    id: "tg",
    href: "/tg",
    title: "Triglycerides",
    blurb: "What a triglyceride number means, pancreatitis risk, and what typically lowers it.",
  },
  {
    id: "apob",
    href: "/apob",
    title: "ApoB",
    blurb: "What particle number means, when it disagrees with LDL, and what typically lowers it.",
  },
  {
    id: "hdl",
    href: "/hdl",
    title: "HDL",
    blurb: "What HDL means, and why raising it with drugs has not cut heart attacks.",
  },
  {
    id: "lpa",
    href: "/lpa",
    title: "Lp(a)",
    blurb: "What lipoprotein(a) means, the once-in-adulthood test, and what can change risk.",
  },
] as const;

export type SciencePage = (typeof SCIENCE_PAGES)[number];
export type SciencePageId = SciencePage["id"];

export const LEARN_BOARD_SECTIONS = [{ id: "science", label: "Science" }, ...learnSections] as const;

export type LearnBoardSection = (typeof LEARN_BOARD_SECTIONS)[number]["id"];

export function sciencePageHits(term: string): SciencePage[] {
  const needle = term.trim().toLowerCase();

  if (!needle) {
    return [];
  }

  return SCIENCE_PAGES.filter((page) => `${page.title} ${page.blurb}`.toLowerCase().includes(needle));
}
