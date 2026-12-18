import { Suspense } from "react";
import type { Metadata } from "next";

import { ReviewBoard } from "@/components/review-board";
import { ProofBoardSkeleton } from "@/components/page-skeletons";
import { GuestPagesSqlPaste, PublicBrowseSqlPaste } from "@/components/sql-paste";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadMissionHome } from "@/lib/missions/load";
import { isReviewableEnrollment } from "@/lib/reviews/eligibility";
import { loadMissionDirectReviews, loadReviewCatalog } from "@/lib/reviews/load";
import { presentProofCatalog } from "@/lib/reviews/medications";
import { shareMeta } from "@/lib/seo";

const live = process.env.NEXT_PUBLIC_APP_ENV === "live";

export async function generateMetadata(): Promise<Metadata> {
  const catalog = await loadReviewCatalog();
  const names = presentProofCatalog(catalog.items)
    .slice(0, 8)
    .map((item) => item.name);
  const description = names.length
    ? `Proof Board summary scores for ${names.join(", ")}.`
    : "Community challenge scores and science grades.";

  return shareMeta("Proof Board", description, {
    path: "/reviews",
    robots: live ? { index: true, follow: true } : { index: false, follow: false },
  });
}

export default function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  return (
    <Suspense fallback={<ProofBoardSkeleton />}>
      <ReviewsBody searchParams={searchParams} />
    </Suspense>
  );
}

async function ReviewsBody({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  const session = await getSessionState();
  const query = await searchParams;
  const guest = session.status === "anonymous";
  const setup = !live;
  const focus = session.status === "ready" ? session.profile.focus : null;
  const unitPreference = session.status === "ready" ? session.profile.unit_preference : "mg_dl";
  const reviewId = typeof query.review === "string" ? query.review : null;
  const home = session.status === "ready" ? await loadMissionHome() : { enrollments: [] };
  const finished = guest
    ? []
    : home.enrollments
        .filter((mission) => isReviewableEnrollment(mission))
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
  const catalog = await loadReviewCatalog();

  if (catalog.needsSql || (guest && catalog.items.length === 0 && !catalog.failed)) {
    return guest ? <GuestPagesSqlPaste setup={setup} /> : <PublicBrowseSqlPaste setup={setup} />;
  }

  if (catalog.failed) {
    return <p className="card">The Proof Board could not be loaded. Refresh and try again.</p>;
  }

  return (
    <div className="stack proof-page">
      <ReviewBoard
        focus={focus}
        items={presentProofCatalog(catalog.items)}
        finished={finished}
        reviewId={open?.enrollmentId ?? null}
        unitPreference={unitPreference}
        existing={mine}
        guest={guest}
      />
      <MedicalDisclaimer />
    </div>
  );
}
