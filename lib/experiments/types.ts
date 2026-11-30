import type { Scorecard } from "@/lib/reviews/types";

export const PHASE4_SQL_FILE = "cp-app/supabase/migrations/20261125010000_phase4_community.sql";

export const PHASE4_SQL_MESSAGE =
  "Community experiments need an update on the testing project whose id starts with mwxc and ends with kiyv. Open that project, choose SQL Editor, paste the entire file cp-app/supabase/migrations/20261125010000_phase4_community.sql, and click Run with nothing highlighted. That file also sets the testing user dmangels as an admin.";

export type Proposal = {
  id: string;
  slug: string;
  name: string;
  status: "draft" | "unlisted" | "live" | "hidden" | "rejected";
  lane: "green" | "yellow" | "red" | null;
  reason: string | null;
  createdAt: string;
  memberCount: number;
  what: string;
  amount: string;
  days: number;
  target: string;
  source: string;
  condition: "blood_pressure" | "cholesterol";
  score: Scorecard | null;
};

export type ProposalNote = {
  id: string;
  body: string;
  href: string | null;
};

export type ProposalDraft = {
  id?: string;
  name: string;
  what: string;
  amount: string;
  days: number;
  unit: "days" | "weeks";
  target: string;
  source: string;
  condition: "blood_pressure" | "cholesterol";
};

export const ideaSources = [
  { id: "study", label: "A study" },
  { id: "doctor", label: "A doctor" },
  { id: "article", label: "An article" },
  { id: "personal", label: "My own idea" },
] as const;

export function sourceLabel(source: string) {
  return ideaSources.find((item) => item.id === source)?.label ?? "A personal idea";
}
