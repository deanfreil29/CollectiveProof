import type { Proposal } from "@/lib/experiments/types";
import { outcomeNote } from "@/lib/reviews/present";

export function proposalOutcome(proposal: Proposal) {
  if (!proposal.score?.clean.ready) {
    return null;
  }

  return outcomeNote({ kind: "mission", target: proposal.target, score: proposal.score });
}
