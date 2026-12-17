import Link from "next/link";
import type { ReactNode } from "react";

import { DirectReviewForm } from "@/components/direct-review";
import { challengePhoto } from "@/components/mission-art";
import { Photo } from "@/components/photo";
import { ReviewResults } from "@/components/review-results";
import { ReviewThread } from "@/components/review-thread";
import { MedicalDisclaimer } from "@/components/status-screens";
import { conditionNames } from "@/lib/reviews/present";
import type { ReviewAccess } from "@/lib/reviews/eligibility";
import { outcomeSummary } from "@/lib/reviews/outcome";
import { categoryLabel, type PublicReview, type ReviewListItem, type ReviewPageData } from "@/lib/reviews/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export function ChallengeReview({
  item,
  reviews,
  mine,
  sessionReady,
  preview,
  unitPreference,
  reviewsReady,
  notices,
  reviewAccess = "none",
}: {
  item: ReviewListItem;
  reviews: PublicReview[];
  mine: ReviewPageData["mine"];
  sessionReady: boolean;
  preview: boolean;
  unitPreference: "mg_dl" | "mmol_l";
  reviewsReady: boolean;
  notices: ReactNode;
  reviewAccess?: ReviewAccess;
}) {
  const photo = challengePhoto(item.slug);
  const meta = [categoryLabel(item.category, item.type), conditionNames(item.conditions)].filter(Boolean).join(" · ");
  const firstReview = reviews.length === 0;

  return (
    <div className={`stack review-detail proof-review${firstReview ? "" : " has-reviews"}`}>
      <header className={photo ? "proof-review-hero" : "proof-review-hero proof-review-hero-plain"}>
        {photo ? <Photo className="proof-review-hero-photo" src={photo.src} alt={photo.alt} priority /> : null}
        <div className="proof-review-hero-shade" aria-hidden="true" />
        <div className="proof-review-hero-copy">
          <Link className="proof-review-back" href="/reviews">
            <span aria-hidden="true">←</span>
            Proof Board
          </Link>
          <div className="proof-review-heading">
            <h1 className="proof-review-title">{item.name}</h1>
            {meta ? <p className="proof-review-meta">{meta}</p> : null}
          </div>
        </div>
      </header>
      {notices}
      <div className="proof-review-grid">
        <ReviewResults item={item} />
        {firstReview ? <p className="reviews-count-mobile">Reviews (0)</p> : null}
        <ReviewCompose
          item={item}
          mine={mine}
          sessionReady={sessionReady}
          preview={preview}
          unitPreference={unitPreference}
          reviewsReady={reviewsReady}
          firstReview={firstReview}
          reviewAccess={reviewAccess}
        />
      </div>
      {reviews.length > 0 ? (
        <section className="proof-reviews" aria-labelledby="reviews-title">
          <div className="proof-reviews-head">
            <h2 id="reviews-title">Reviews</h2>
            <p className="proof-reviews-sort">Newest</p>
          </div>
          <ReviewThread reviews={reviews} guest={!sessionReady} replyHref={`/missions/${item.slug}`} />
        </section>
      ) : null}
      <MedicalDisclaimer />
    </div>
  );
}

function ReviewCompose({
  item,
  mine,
  sessionReady,
  preview,
  unitPreference,
  reviewsReady,
  firstReview,
  reviewAccess,
}: {
  item: ReviewListItem;
  mine: ReviewPageData["mine"];
  sessionReady: boolean;
  preview: boolean;
  unitPreference: "mg_dl" | "mmol_l";
  reviewsReady: boolean;
  firstReview: boolean;
  reviewAccess: ReviewAccess;
}) {
  if (preview) {
    return (
      <section className="review-compose">
        <h2>{firstReview ? "Be the first to review" : "Write a review"}</h2>
        <p className="review-compose-lead">Create an account to leave a review.</p>
      </section>
    );
  }

  if (!sessionReady) {
    const next = encodeURIComponent(`/reviews/mission/${item.slug}`);

    return (
      <section className="review-compose">
        <h2>{firstReview ? "Be the first to review" : "Write a review"}</h2>
        <p className="review-compose-lead">Create an account to leave a review.</p>
        <Link className="btn-primary review-submit" href="/signup">
          Create account
        </Link>
        <Link className="btn-secondary review-submit" href={`/login?next=${next}`}>
          Log in
        </Link>
      </section>
    );
  }

  if (mine) {
    return (
      <section className="review-compose">
        <h2>Your review</h2>
        <p className="review-compose-lead">
          You rated this {mine.stars} of 5.
          {mine.outcome ? ` Outcome: ${outcomeSummary(mine.outcome)}.` : ""}
        </p>
        {mine.verified ? <p className="stat-note">Those numbers can be included in community totals.</p> : null}
      </section>
    );
  }

  if (!reviewsReady) {
    return (
      <section className="review-compose">
        <h2>{firstReview ? "Be the first to review" : "Write a review"}</h2>
        <p className="review-compose-lead">{MEMBER_UNAVAILABLE}</p>
      </section>
    );
  }

  if (reviewAccess !== "reviewable") {
    return (
      <section className="review-compose">
        <h2>{firstReview ? "Be the first to review" : "Write a review"}</h2>
        <p className="review-compose-lead">
          {reviewAccess === "active"
            ? "Finish or leave this challenge to leave a review."
            : "Complete this challenge to leave a review."}
        </p>
        <Link className="btn-primary review-submit" href={`/missions/${item.slug}`}>
          {reviewAccess === "active" ? "Open challenge" : "View challenge"}
        </Link>
      </section>
    );
  }

  return (
    <DirectReviewForm
      compact
      firstReview={firstReview}
      missionId={item.id}
      target={item.target}
      unitPreference={unitPreference}
    />
  );
}
