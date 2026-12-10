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
  targets: string[];
  source: string;
  reasoning: string;
  citations: string;
  condition: "blood_pressure" | "cholesterol" | "both";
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
  reasoning: string;
  citations: string;
  condition: "blood_pressure" | "cholesterol" | "both";
};

export const PROPOSE_SQL_FILE = "cp-app/supabase/migrations/20261204020000_unmark_done_and_propose_both.sql";

export const PROPOSE_SQL_MESSAGE =
  "Proposing with blood pressure, cholesterol, or both needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261204020000_unmark_done_and_propose_both.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const PROPOSE_TARGETS_SQL_FILE = "cp-app/supabase/migrations/20261208221000_proposal_target_metrics.sql";

export const PROPOSE_TARGETS_SQL_MESSAGE =
  "Choosing more than one target, or ApoB, needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261208221000_proposal_target_metrics.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const proposalTargets = ["blood_pressure", "ldl", "apob", "triglycerides", "other"] as const;

export const legacyProposalTargets = ["blood_pressure", "ldl", "triglycerides", "other"] as const;

export const MANUAL_REVIEW_REASON = "Sent to an admin for review.";

export const ideaSources = [
  { id: "study", label: "A study" },
  { id: "doctor", label: "A doctor" },
  { id: "article", label: "An article" },
  { id: "personal", label: "My own idea" },
] as const;

export function chosenProposalTargets(value: unknown, fallback = "") {
  const raw = new Set(
    (Array.isArray(value) ? value : [fallback]).filter((item): item is string => typeof item === "string"),
  );
  const picked = proposalTargets.filter((item) => raw.has(item));

  return picked.length > 0 ? [...picked] : fallback && (proposalTargets as readonly string[]).includes(fallback) ? [fallback] : [];
}

export function sourceLabel(source: string) {
  return ideaSources.find((item) => item.id === source)?.label ?? "A personal idea";
}
