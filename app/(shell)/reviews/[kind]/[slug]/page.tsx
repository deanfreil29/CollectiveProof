import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AccountGate } from "@/components/account-gate";
import { ChallengeReview } from "@/components/challenge-review";
import { DirectReviewForm } from "@/components/direct-review";
import { ReviewThread } from "@/components/review-thread";
import { GuestPagesSqlPaste } from "@/components/sql-paste";
import { ScoreGauges } from "@/components/score-gauges";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadMissionHome } from "@/lib/missions/load";
import { reviewAccessForMission } from "@/lib/reviews/eligibility";
import { loadMissionDirectReviews, loadReviewPage } from "@/lib/reviews/load";
import { outcomeSummary } from "@/lib/reviews/outcome";
import { publishScienceScore } from "@/lib/missions/science-grades";
import { conditionNames, gaugesFor, outcomeNote } from "@/lib/reviews/present";
import { categoryLabel } from "@/lib/reviews/types";
import { shareMeta } from "@/lib/seo";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ kind: string; slug: string }>;
}): Promise<Metadata> {
  const { kind, slug } = await params;
  const loaded = await loadReviewPage(kind, slug);
  const name = loaded.page?.item.name ?? "Review";

  return shareMeta(name, `${name} on the Collective Proof Proof Board.`, {
    path: `/reviews/${kind}/${slug}`,
  });
}

export default async function ReviewItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string; slug: string }>;
  searchParams: Promise<{ held?: string }>;
}) {
  const session = await getSessionState();

  if (session.status !== "anonymous" && session.status !== "ready") {
    return null;
  }

  const guest = session.status === "anonymous";
  const { kind, slug } = await params;
  const query = await searchParams;
  const loaded = await loadReviewPage(kind, slug);

  if (loaded.needsSql) {
    return guest ? (
      <GuestPagesSqlPaste setup={process.env.NEXT_PUBLIC_APP_ENV !== "live"} />
    ) : (
      <p className="card">{MEMBER_UNAVAILABLE}</p>
    );
  }

  if (loaded.failed) {
    return <p className="card">This review could not be loaded. Refresh and try again.</p>;
  }

  if (loaded.missing || !loaded.page) {
    notFound();
  }

  const item = {
    ...loaded.page.item,
    score:
      loaded.page.item.kind === "mission"
        ? publishScienceScore(loaded.page.item.slug, loaded.page.item.type, loaded.page.item.score)
        : loaded.page.item.score,
  };
  const medication = item.category === "med" || item.category === "procedure";
  const direct =
    guest || item.kind !== "mission"
      ? { ready: true as const, reviews: [], mine: null }
      : await loadMissionDirectReviews(item.id);
  const mine = loaded.page.mine ?? direct.mine;
  const liveReviews = [...loaded.page.reviews, ...direct.reviews].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || Number(b.verified) - Number(a.verified) || b.helpful - a.helpful,
  );
  const notices = (
    <>
      {query.held === "1" ? (
        <p className="review-panel">
          Your rating was saved. The written note is held for a reviewer because it may tell people to change a
          prescription.
        </p>
      ) : null}
      {query.held === "0" ? (
        <p className="review-panel">
          Your rating was saved. The written note could not be held for a reviewer. Remove any sentence about changing
          a prescription.
        </p>
      ) : null}
      {medication ? (
        <p className="review-panel">Don&apos;t stop or change a prescription without talking to your doctor.</p>
      ) : null}
    </>
  );

  if (item.kind === "mission") {
    const home = session.status === "ready" ? await loadMissionHome() : { enrollments: [] };
    const reviewAccess = reviewAccessForMission(home.enrollments, item);

    return (
      <ChallengeReview
        item={item}
        reviews={liveReviews}
        mine={mine}
        sessionReady={session.status === "ready"}
        preview={false}
        unitPreference={session.status === "ready" ? session.profile.unit_preference : "mg_dl"}
        reviewsReady={direct.ready}
        notices={notices}
        reviewAccess={reviewAccess}
      />
    );
  }

  return (
    <div className="stack review-detail">
      <Link className="back-link" href="/reviews">
        ← Proof Board
      </Link>
      <header className="review-hero">
        <div className="badge-row">
          <span className={item.type === "community" ? "badge badge-community" : "badge"}>
            {categoryLabel(item.category, item.type)}
          </span>
          {item.drugClass ? <span className="badge">{item.drugClass}</span> : null}
          {item.conditions.length > 0 ? <span className="badge">{conditionNames(item.conditions)}</span> : null}
        </div>
        <h1 className="page-title">{item.name}</h1>
      </header>
      {notices}
      <ScoreGauges gauges={gaugesFor(item)} layout="rows" />
      {item.score.clean.ready ? <p className="review-outcome">{outcomeNote(item)}</p> : null}
      {loaded.page.cost ? <p className="review-outcome">Typical cost: {loaded.page.cost}</p> : null}
      {mine ? (
        <section className="review-panel stack" aria-labelledby="your-review-title">
          <h2 id="your-review-title">Your review</h2>
          <p>
            You rated this {mine.stars} of 5.
            {mine.outcome ? ` Outcome: ${outcomeSummary(mine.outcome)}.` : ""}
          </p>
          {mine.verified ? <p className="stat-note">Those numbers can be included in community totals.</p> : null}
        </section>
      ) : null}
      <section className="stack" aria-labelledby="reviews-title">
        <h2 id="reviews-title">Reviews</h2>
        <ReviewThread reviews={liveReviews} guest={guest} />
      </section>
      {guest && !mine ? (
        <AccountGate
          heading="h2"
          title="Create an account to rate this"
          detail="Anyone can read these scores and reviews. Rating needs an account."
          next={`/reviews/${kind}/${slug}`}
        />
      ) : null}
      {session.status === "ready" && !mine ? (
        <DirectReviewForm itemId={item.id} target={item.target} unitPreference={session.profile.unit_preference} />
      ) : null}
      <MedicalDisclaimer />
    </div>
  );
}
