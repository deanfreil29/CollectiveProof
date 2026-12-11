export const LEARN_SQL_FILE = "cp-app/supabase/migrations/20261130220000_learn_sections.sql";

export const LEARN_SQL_MESSAGE =
  "Learn guides need an update on the testing project whose id starts with mwxc and ends with kiyv. Run the Phase 4 file first if needed, then run cp-app/supabase/migrations/20261125180000_phase5_learn.sql, cp-app/supabase/migrations/20261126020000_learn_content.sql, cp-app/supabase/migrations/20261126030000_learn_library.sql, cp-app/supabase/migrations/20261130210000_learn_site_copy.sql, and cp-app/supabase/migrations/20261130220000_learn_sections.sql. Paste and run each whole file with nothing highlighted. The sections file only sorts known guides into Diet, Lifestyle, Medications, and Procedures. It does not publish them.";

export const learnSections = [
  { id: "diet", label: "Diet" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "supplements", label: "Supplements" },
  { id: "medications", label: "Medications" },
  { id: "procedures", label: "Procedures" },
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

export const NEWSLETTER_SQL_FILE = "cp-app/supabase/migrations/20261210160000_newsletter.sql";

export const NEWSLETTER_SQL_MESSAGE =
  "Learn email sign-up needs one SQL file. Paste the whole file cp-app/supabase/migrations/20261210160000_newsletter.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then try again. Safe to re-run.";

export function isLearnSection(value: string): value is LearnSection {
  return learnSections.some((section) => section.id === value);
}
