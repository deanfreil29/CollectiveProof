"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { OtcBottleIcon, RxBottleIcon } from "@/components/bottle-art";
import { ChallengeReviewForm } from "@/components/challenge-review-form";
import { ConditionToggle } from "@/components/condition-toggle";
import { challengePhoto, MissionArt } from "@/components/mission-art";
import { Photo } from "@/components/photo";
import { MiniGauges } from "@/components/score-gauges";
import { ReviewChallenge } from "@/components/review-challenge";
import { publishScienceScore } from "@/lib/missions/science-grades";
import { gaugesFor } from "@/lib/reviews/present";
import type { MemberOutcome } from "@/lib/reviews/outcome";
import { categoryLabel, reviewHref, type ReviewListItem } from "@/lib/reviews/types";

const categories = [
  { id: "all", label: "All" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "diet", label: "Diet" },
  { id: "supplement", label: "Supplements" },
  { id: "med", label: "Meds" },
  { id: "procedure", label: "Procedures" },
] as const;

const sortOptions = [
  { id: "science", label: "Science grade" },
  { id: "scienceOutcome", label: "Science outcome" },
  { id: "member", label: "Community grade" },
  { id: "effect", label: "Community outcome" },
] as const;

export type FinishedChallenge = {
  enrollmentId: string;
  missionId: string;
  slug: string;
  name: string;
  target: string;
  conditions: string[];
};

export function ReviewBoard({
  focus,
  items,
  finished,
  reviewId,
  unitPreference,
  existing,
  guest = false,
}: {
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  items: ReviewListItem[];
  finished: FinishedChallenge[];
  reviewId: string | null;
  unitPreference: "mg_dl" | "mmol_l";
  existing: { stars: number; outcome: MemberOutcome | null } | null;
  guest?: boolean;
}) {
  const [condition, setCondition] = useState<"blood_pressure" | "cholesterol">(
    focus === "cholesterol" ? "cholesterol" : "blood_pressure",
  );
  const [category, setCategory] = useState<(typeof categories)[number]["id"]>("all");
  const [sort, setSort] = useState<(typeof sortOptions)[number]["id"]>("science");
  const [sortOpen, setSortOpen] = useState(false);
  const [gate, setGate] = useState<ReviewListItem | null>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLDialogElement>(null);
  const sortLabel = sortOptions.find((option) => option.id === sort)?.label ?? "Sort";

  useEffect(() => {
    if (!sortOpen) {
      return;
    }

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !sortRef.current?.contains(event.target)) {
        setSortOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSortOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [sortOpen]);

  useEffect(() => {
    if (!reviewId) {
      return;
    }

    document.getElementById("your-review")?.scrollIntoView({ block: "start" });
  }, [reviewId]);

  useEffect(() => {
    const dialog = gateRef.current;

    if (!dialog) {
      return;
    }

    if (gate) {
      if (!dialog.open) {
        dialog.showModal();
      }

      dialog.querySelector<HTMLButtonElement>(".history-close")?.focus();
      return;
    }

    if (dialog.open) {
      dialog.close();
    }
  }, [gate]);

  const ranked = useMemo(
    () =>
      items.map((item) =>
        item.kind === "mission" ? { ...item, score: publishScienceScore(item.slug, item.type, item.score) } : item,
      ),
    [items],
  );

  const visible = useMemo(() => {
    return ranked
      .filter((item) => {
        const matchesCondition = item.conditions.includes(condition);
        const matchesCategory = category === "all" || (item.type !== "community" && item.category === category);
        return matchesCondition && matchesCategory;
      })
      .sort((a, b) => compareReviews(a, b, sort));
  }, [category, condition, ranked, sort]);

  return (
    <div className="review-page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Proof Board</h1>
          <p className="page-kicker">
            Review and rate science or community-backed challenges and therapeutics.
          </p>
        </div>
      </div>

      <ConditionToggle condition={condition} onChange={setCondition} />

      <div className="chip-row" role="group" aria-label="Category">
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip"
            aria-pressed={category === item.id}
            onClick={() => setCategory(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {guest ? null : (
      <section className="stack" id="your-review" aria-labelledby="your-review-title">
        <h2 id="your-review-title">Your review</h2>
        {finished.length === 0 ? (
          <p className="card">Finish a challenge to add your community grade and outcome.</p>
        ) : (
          <div className="finished-reviews">
            {finished.map((challenge) => {
              const open = challenge.enrollmentId === reviewId;

              return (
                <article key={challenge.enrollmentId} className="finished-review">
                  {open ? (
                    <ChallengeReviewForm
                      enrollmentId={challenge.enrollmentId}
                      name={challenge.name}
                      target={challenge.target}
                      conditions={challenge.conditions}
                      unitPreference={unitPreference}
                      existing={existing}
                    />
                  ) : (
                    <>
                      <h3>{challenge.name}</h3>
                      <ReviewChallenge enrollmentId={challenge.enrollmentId} />
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
      )}

      <section className="stack" aria-labelledby="top-reviewed">
        <div className="review-ranked-head">
          <h2 id="top-reviewed">Ranked challenges</h2>
          <div className="review-tools">
            <div className="catalog-sort-menu" ref={sortRef}>
              <button
                type="button"
                className="catalog-sort-button"
                aria-expanded={sortOpen}
                aria-controls="review-sort-menu"
                onClick={() => setSortOpen((open) => !open)}
              >
                <span>Sort</span>
                <span className="catalog-sort-current">{sortLabel}</span>
                <ChevronIcon />
              </button>
              {sortOpen ? (
                <div id="review-sort-menu" className="catalog-sort-pop" role="menu" aria-label="Sort proof board">
                  {sortOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className="catalog-sort-option"
                      role="menuitemradio"
                      aria-checked={sort === option.id}
                      onClick={() => {
                        setSort(option.id);
                        setSortOpen(false);
                      }}
                    >
                      <span>{option.label}</span>
                      {sort === option.id ? <CheckIcon /> : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        {visible.length === 0 ? (
          <p className="card">{emptyCopy(category)}</p>
        ) : (
          <div className="review-scroll">
            <div className="review-head" aria-hidden="true">
              <span className="review-head-photo" />
              <span>Challenge / Therapeutic</span>
              <span>Science grade</span>
              <span>Science outcome</span>
              <span>Community grade</span>
              <span>Community outcome</span>
            </div>
            <ul className="review-list">
              {visible.map((item, index) => {
                const photo = item.category === "med" || item.category === "supplement" ? null : challengePhoto(item.slug);
                const body = (
                  <>
                    <span className="review-photo">
                      <span className="review-photo-media" aria-hidden="true">
                        {item.category === "med" ? (
                          <RxBottleIcon />
                        ) : item.category === "supplement" ? (
                          <OtcBottleIcon />
                        ) : photo ? (
                          <Photo src={photo.src} alt="" />
                        ) : (
                          <MissionArt slug={item.slug} />
                        )}
                      </span>
                      <span className="proof-rank">{index + 1}</span>
                    </span>
                    <span className="review-name">
                      <strong>{item.name}</strong>
                      <span className="badge-row">
                        <span className={item.type === "community" ? "badge badge-community" : "badge"}>
                          {categoryLabel(item.category, item.type)}
                        </span>
                      </span>
                    </span>
                    <MiniGauges gauges={gaugesFor(item, true)} />
                  </>
                );

                return (
                  <li key={`${item.kind}-${item.slug}`}>
                    {guest ? (
                      <button type="button" className="review-row" onClick={() => setGate(item)}>
                        {body}
                      </button>
                    ) : (
                      <Link className="review-row" href={reviewHref(item)}>
                        {body}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
      {guest ? (
        <dialog
          ref={gateRef}
          className="update-dialog"
          aria-labelledby="proof-gate-title"
          onClose={() => setGate(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setGate(null);
            }
          }}
        >
          <div className="stack">
            <div className="history-head">
              <h2 id="proof-gate-title">Create an account to continue</h2>
              <button type="button" className="history-close" onClick={() => setGate(null)}>
                Close
              </button>
            </div>
            <p>
              {gate
                ? `Opening ${gate.name} on the Proof Board needs an account.`
                : "Opening a challenge on the Proof Board needs an account."}
            </p>
            <Link className="btn-primary btn-block" href="/signup">
              Create account
            </Link>
            <Link
              className="btn-secondary btn-block"
              href={gate ? `/login?next=${encodeURIComponent(reviewHref(gate))}` : "/login"}
            >
              Log in
            </Link>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}

function compareReviews(
  a: ReviewListItem,
  b: ReviewListItem,
  sort: (typeof sortOptions)[number]["id"],
) {
  if (sort === "science") {
    const rank = { A: 4, B: 3, C: 2, D: 1 } as Record<string, number>;
    return (rank[b.score.science] ?? -1) - (rank[a.score.science] ?? -1) || a.name.localeCompare(b.name);
  }

  if (sort === "scienceOutcome") {
    return outcomeRank(b) - outcomeRank(a) || a.name.localeCompare(b.name);
  }

  if (sort === "member") {
    return (b.score.stars ?? -1) - (a.score.stars ?? -1) || b.score.starCount - a.score.starCount || a.name.localeCompare(b.name);
  }

  if (sort === "effect") {
    return communityEffect(b) - communityEffect(a) || a.name.localeCompare(b.name);
  }

  return b.score.starCount - a.score.starCount || a.name.localeCompare(b.name);
}

function outcomeRank(item: ReviewListItem) {
  const outcome = item.score.scienceOutcome;

  if (!outcome?.ready || outcome.rank === null) {
    return Number.NEGATIVE_INFINITY;
  }

  return outcome.rank;
}

function communityEffect(item: ReviewListItem) {
  const change = item.score.clean.medianPercent;

  if (!item.score.clean.ready || change === undefined) {
    return Number.NEGATIVE_INFINITY;
  }

  return item.score.lowerIsBetter ? -change : change;
}

function ChevronIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m6 8 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m4 10 4 4 8-8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function emptyCopy(category: (typeof categories)[number]["id"]) {
  if (category === "all") {
    return "Nothing in this list yet.";
  }

  const label = categories.find((item) => item.id === category)?.label.toLowerCase() ?? "matching";

  return `No ${label} reviews yet.`;
}
