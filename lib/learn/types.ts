export const LEARN_SQL_FILE = "cp-app/supabase/migrations/20261125180000_phase5_learn.sql";

export const LEARN_SQL_MESSAGE =
  "Learn guides need an update on the testing project whose id starts with mwxc and ends with kiyv. Run the Phase 4 file first if needed, then run cp-app/supabase/migrations/20261125180000_phase5_learn.sql, cp-app/supabase/migrations/20261126020000_learn_content.sql, cp-app/supabase/migrations/20261126030000_learn_library.sql, and cp-app/supabase/migrations/20261130210000_learn_site_copy.sql. Paste and run each whole file with nothing highlighted. The sourced guides stay drafts until a reviewer publishes them.";

export const learnSections = [
  { id: "start_here", label: "Start here" },
  { id: "mission_guide", label: "Challenge guides" },
  { id: "meds_procedures", label: "Meds & procedures" },
  { id: "myth_vs_fact", label: "Myth vs. fact" },
] as const;

export type LearnSection = (typeof learnSections)[number]["id"];

export type LearnSource = {
  label: string;
  url: string;
};

export type LearnArticle = {
  slug: string;
  title: string;
  section: LearnSection;
  condition: "blood_pressure" | "cholesterol" | null;
  body: string;
  keyNumber: string | null;
  bottomLine: string | null;
  minutes: number | null;
  sources: LearnSource[];
  lastReviewed: string | null;
  reviewer: string | null;
  actionType: "start_mission" | "see_reviews" | null;
  actionTarget: string | null;
  actionLabel: string | null;
  actionHref: string | null;
  draft: boolean;
};

export function isLearnSection(value: string): value is LearnSection {
  return learnSections.some((section) => section.id === value);
}
