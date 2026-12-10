import type { Metadata } from "next";

import { AccountGate } from "@/components/account-gate";
import { ProofLeaderboard } from "@/components/proof-leaderboard";
import { ReviewBoard } from "@/components/review-board";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { homeChallengeCopy } from "@/lib/missions/home-card";
import { loadMissionHome } from "@/lib/missions/load";
import { loadMissionDirectReviews, loadProofLeaders, loadReviewCatalog } from "@/lib/reviews/load";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export const metadata: Metadata = { title: "Proof Board" };

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  const session = await getSessionState();
  const query = await searchParams;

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
  const unitPreference = session.status === "ready" ? session.profile.unit_preference : "mg_dl";
  const reviewId = typeof query.review === "string" ? query.review : null;
  const home = session.status === "ready" ? await loadMissionHome() : { enrollments: [] };
  const finished = home.enrollments
    .filter((mission) => homeChallengeCopy(mission).done)
    .map((mission) => ({
      enrollmentId: mission.id,
      missionId: mission.missionId,
      slug: mission.slug,
      name: mission.name,
      target: mission.target,
      conditions: mission.conditions,
    }));
  const open = finished.find((mission) => mission.enrollmentId === reviewId) ?? null;
  const mine = open ? (await loadMissionDirectReviews(open.missionId)).mine : null;
  const [catalog, leaders] = await Promise.all([
    loadReviewCatalog(),
    loadProofLeaders().catch(() => ({
      needsSql: false as const,
      failed: true as const,
      rows: [],
    })),
  ]);

  if (catalog.needsSql) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  if (catalog.failed) {
    return <p className="card">The Proof Board could not be loaded. Refresh and try again.</p>;
  }

  return (
    <div className="stack proof-page">
      <div className="proof-layout">
        <div className="stack">
          <ProofLeaderboard rows={leaders.rows} needsSql={leaders.needsSql} failed={leaders.failed} />
        </div>
        <ReviewBoard
          focus={focus}
          items={catalog.items}
          finished={finished}
          reviewId={open?.enrollmentId ?? null}
          unitPreference={unitPreference}
          existing={mine}
        />
      </div>
      <MedicalDisclaimer />
    </div>
  );
}
