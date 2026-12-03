import type { Metadata } from "next";

import { AccountGate } from "@/components/account-gate";
import { ProofLeaderboard } from "@/components/proof-leaderboard";
import { ProofWins } from "@/components/proof-wins";
import { ReviewBoard } from "@/components/review-board";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadRecentProofWins } from "@/lib/engagement/load";
import { loadProofLeaders, loadReviewCatalog } from "@/lib/reviews/load";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export const metadata: Metadata = { title: "Proof Board" };

export default async function ReviewsPage() {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Log in to open the Proof Board"
        detail="Ratings and your standing need an account."
        next="/reviews"
      />
    );
  }

  const focus = session.status === "ready" ? session.profile.focus : null;
  const [catalog, leaders, wins] = await Promise.all([
    loadReviewCatalog(),
    loadProofLeaders().catch(() => ({
      needsSql: false as const,
      failed: true as const,
      rows: [],
    })),
    loadRecentProofWins(),
  ]);

  if (catalog.needsSql) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  if (catalog.failed) {
    return <p className="card">The Proof Board could not be loaded. Refresh and try again.</p>;
  }

  return (
    <div className="stack">
      <div className="proof-layout">
        <div className="stack">
          <ProofWins wins={wins.wins} needsSql={wins.needsSql} failed={wins.failed} />
          <ProofLeaderboard rows={leaders.rows} needsSql={leaders.needsSql} failed={leaders.failed} />
        </div>
        <ReviewBoard focus={focus} items={catalog.items} />
      </div>
      <MedicalDisclaimer />
    </div>
  );
}
