import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AccountGate } from "@/components/account-gate";
import { DirectReviewForm } from "@/components/direct-review";
import { StartMission } from "@/components/mission-controls";
import { ReviewThread } from "@/components/review-thread";
import { GuestPagesSqlPaste } from "@/components/sql-paste";
import { ScoreGauges } from "@/components/score-gauges";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { homeChallengeCopy } from "@/lib/missions/home-card";
import { loadMissionHome } from "@/lib/missions/load";
import type { MemberMission } from "@/lib/missions/types";
import { loadMissionDirectReviews, loadReviewPage } from "@/lib/reviews/load";
import { outcomeSummary } from "@/lib/reviews/outcome";
import { publishScienceScore } from "@/lib/missions/science-grades";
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

  return {
    title: loaded.page?.item.name ?? "Review",
  };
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
  const reviews = [...loaded.page.reviews, ...direct.reviews].sort(
    (a, b) => Number(b.verified) - Number(a.verified) || b.helpful - a.helpful || b.createdAt.localeCompare(a.createdAt),
  );
  const enrollment =
    guest || item.kind !== "mission" ? null : currentEnrollment((await loadMissionHome()).enrollments, item.slug);
  const progress = enrollment ? homeChallengeCopy(enrollment) : null;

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
      <ScoreGauges gauges={gaugesFor(item)} layout="cards" />
      {item.score.clean.ready ? <p className="review-outcome">{outcomeNote(item)}</p> : null}
      <section className="review-panel stack" aria-labelledby="side-effects-title">
        <h2 id="side-effects-title">Side effects reported</h2>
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
          <p className="stat-note">
            {loaded.page.effectsReady
              ? "No side effects were reported."
              : "Side effects show once 10 members have rated this."}
          </p>
        )}
        {loaded.page.cost ? <p className="stat-note">Typical cost: {loaded.page.cost}</p> : null}
      </section>
      {medication ? (
        <p className="review-panel">Don&apos;t stop or change a prescription without talking to your doctor.</p>
      ) : null}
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
        <ReviewThread reviews={reviews} guest={guest} />
      </section>
      {guest && !mine ? (
        <AccountGate
          heading="h2"
          title="Create an account to rate this"
          detail="Anyone can read these scores and reviews. Rating needs an account."
          next={`/reviews/${kind}/${slug}`}
        />
      ) : null}
      {session.status === "ready" && item.kind === "item" && !mine ? (
        <DirectReviewForm itemId={item.id} target={item.target} unitPreference={session.profile.unit_preference} />
      ) : null}
      {session.status === "ready" && item.kind === "mission" && !mine && direct.ready ? (
        <DirectReviewForm missionId={item.id} target={item.target} unitPreference={session.profile.unit_preference} />
      ) : null}
      {session.status === "ready" && item.kind === "mission" && !mine && !direct.ready ? (
        <p id="write-review" className="review-panel">
          {MEMBER_UNAVAILABLE}
        </p>
      ) : null}
      {item.kind === "mission" && progress ? (
        <section className="review-panel review-next" aria-labelledby="challenge-next-title">
          <div>
            <h2 id="challenge-next-title">{progress.done ? "Challenge completed" : "You're on this challenge"}</h2>
            {progress.done ? null : <p>{progress.line}</p>}
          </div>
          <Link className="btn-secondary" href={`/missions/${item.slug}`}>
            Open challenge
          </Link>
        </section>
      ) : null}
      {item.kind === "mission" && !progress ? (
        guest ? (
          <section className="review-panel stack">
            <AccountGate
              heading="h2"
              title="Create an account to start"
              detail="Anyone can read this page. Starting the challenge needs an account."
              next={`/missions/${item.slug}`}
            />
          </section>
        ) : (
          <section className="review-panel stack" aria-labelledby="try-challenge-title">
            <h2 id="try-challenge-title">Try this challenge</h2>
            <StartMission missionId={item.id} nextHref={`/missions/${item.slug}`} showStack={false} />
          </section>
        )
      ) : null}
      <MedicalDisclaimer />
    </div>
  );
}

function currentEnrollment(enrollments: MemberMission[], slug: string) {
  const matches = enrollments.filter((mission) => mission.slug === slug);
  return matches.find((mission) => mission.status === "active") ?? matches[0] ?? null;
}
