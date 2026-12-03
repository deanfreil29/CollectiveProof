import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AccountGate } from "@/components/account-gate";
import { DirectReviewForm } from "@/components/direct-review";
import { StartMission } from "@/components/mission-controls";
import { ReviewThread } from "@/components/review-thread";
import { ScoreGauges } from "@/components/score-gauges";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadMissionDirectReviews, loadReviewPage } from "@/lib/reviews/load";
import { conditionNames, gaugesFor, outcomeNote } from "@/lib/reviews/present";
import { categoryLabel } from "@/lib/reviews/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ kind: string; slug: string }>;
}): Promise<Metadata> {
  const { kind, slug } = await params;
  const loaded = await loadReviewPage(kind, slug);

  return { title: loaded.page?.item.name ?? "Review" };
}

export default async function ReviewItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string; slug: string }>;
  searchParams: Promise<{ held?: string }>;
}) {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    const { kind, slug } = await params;
    return (
      <AccountGate
        title="Log in to rate this"
        detail="Ratings need an account."
        next={`/reviews/${kind}/${slug}`}
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const { kind, slug } = await params;
  const query = await searchParams;
  const loaded = await loadReviewPage(kind, slug);

  if (loaded.needsSql) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  if (loaded.failed) {
    return <p className="card">This review could not be loaded. Refresh and try again.</p>;
  }

  if (loaded.missing || !loaded.page) {
    notFound();
  }

  const { item } = loaded.page;
  const medication = item.category === "med" || item.category === "procedure";
  const direct =
    item.kind === "mission"
      ? await loadMissionDirectReviews(item.id)
      : { ready: true as const, reviews: [], mine: null };
  const mine = loaded.page.mine ?? direct.mine;
  const reviews = [...loaded.page.reviews, ...direct.reviews].sort(
    (a, b) => Number(b.verified) - Number(a.verified) || b.helpful - a.helpful || b.createdAt.localeCompare(a.createdAt),
  );

  return (
    <div className="stack review-detail">
      <Link className="back-link" href="/reviews">
        ← Proof Board
      </Link>
      <div className="badge-row">
        <span className={item.type === "community" ? "badge badge-community" : "badge"}>
          {categoryLabel(item.category, item.type)}
        </span>
        {item.drugClass ? <span className="badge">{item.drugClass}</span> : null}
        {item.conditions.length > 0 ? <span className="badge">{conditionNames(item.conditions)}</span> : null}
      </div>
      <h1 className="page-title">{item.name}</h1>
      {query.held === "1" ? (
        <p className="card">
          Your rating was saved. The written note is held for a reviewer because it may tell people to change a
          prescription.
        </p>
      ) : null}
      {query.held === "0" ? (
        <p className="card">
          Your rating was saved. The written note could not be held for a reviewer. Remove any sentence about changing
          a prescription.
        </p>
      ) : null}
      {item.kind === "mission" && !mine ? (
        <section className="review-cta">
          <div>
            <h2>Already tried this challenge?</h2>
            <p>Write a review based on your past experience. You do not need to start it in this app.</p>
          </div>
          <a className="btn-secondary" href="#write-review">
            Write a review
          </a>
        </section>
      ) : null}
      <ScoreGauges gauges={gaugesFor(item)} />
      {item.score.clean.ready ? <p>{outcomeNote(item)}</p> : null}
      <section className="card stack">
        <h2>Side effects reported</h2>
        {loaded.page.effectsReady && loaded.page.effects.length > 0 ? (
          <>
            <div className="chip-row">
              {loaded.page.effects.map((effect) => (
                <span key={effect.name} className="badge">
                  {effect.name} · {effect.percent}%
                </span>
              ))}
            </div>
            {loaded.page.stoppedPercent !== null ? (
              <p>Stopped because of it · {loaded.page.stoppedPercent}%</p>
            ) : null}
          </>
        ) : (
          <p>{loaded.page.effectsReady ? "No side effects were reported." : "Side effects show once 10 members have rated this."}</p>
        )}
      </section>
      {loaded.page.cost ? <p>Typical cost: {loaded.page.cost}</p> : null}
      {medication ? (
        <p className="card">Don&apos;t stop or change a prescription without talking to your doctor.</p>
      ) : null}
      <section className="stack">
        <h2>Reviews</h2>
        <ReviewThread reviews={reviews} />
      </section>
      {item.kind === "mission" ? <StartMission missionId={item.id} nextHref={`/missions/${item.slug}`} /> : null}
      {mine ? (
        <p className="card">
          You rated this {mine.stars} of 5 stars.
          {mine.verified ? " Your before-and-after numbers are saved." : ""}
        </p>
      ) : null}
      {item.kind === "item" && !mine ? (
        <DirectReviewForm itemId={item.id} target={item.target} unitPreference={session.profile.unit_preference} />
      ) : null}
      {item.kind === "mission" && !mine && direct.ready ? (
        <DirectReviewForm missionId={item.id} target={item.target} unitPreference={session.profile.unit_preference} />
      ) : null}
      {item.kind === "mission" && !mine && !direct.ready ? (
        <p id="write-review" className="card">
          {MEMBER_UNAVAILABLE}
        </p>
      ) : null}
      <MedicalDisclaimer />
    </div>
  );
}
