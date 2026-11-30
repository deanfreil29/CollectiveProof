import type { Metadata } from "next";

import { ProofLeaderboard } from "@/components/proof-leaderboard";
import { ReviewBoard } from "@/components/review-board";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadProofLeaders, loadReviewCatalog } from "@/lib/reviews/load";
import { REVIEW_SQL_MESSAGE } from "@/lib/reviews/types";

export const metadata: Metadata = { title: "Proof Board" };

export default async function ReviewsPage() {
  const session = await getSessionState();
  const focus = session.status === "ready" ? session.profile.focus : null;
  const [catalog, leaders] = await Promise.all([
    loadReviewCatalog(),
    loadProofLeaders().catch(() => ({
      needsSql: false as const,
      failed: true as const,
      rows: [],
    })),
  ]);

  if (catalog.needsSql) {
    return <p className="card">{REVIEW_SQL_MESSAGE}</p>;
  }

  if (catalog.failed) {
    return <p className="card">The Proof Board could not be loaded. Refresh and try again.</p>;
  }

  return (
    <div className="stack">
      <div className="proof-layout">
        <ProofLeaderboard rows={leaders.rows} needsSql={leaders.needsSql} failed={leaders.failed} />
        <ReviewBoard focus={focus} items={catalog.items} />
      </div>
      <MedicalDisclaimer />
    </div>
  );
}
