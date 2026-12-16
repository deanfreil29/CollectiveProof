"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { OtcBottleIcon, RxBottleIcon } from "@/components/bottle-art";
import { ChallengeReviewForm } from "@/components/challenge-review-form";
import { BloodPressureCuffIcon, BloodTestTubeIcon } from "@/components/condition-icons";
import { challengePhoto, MissionArt } from "@/components/mission-art";
import { Photo } from "@/components/photo";
import { ReviewChallenge } from "@/components/review-challenge";
import { publishScienceScore } from "@/lib/missions/science-grades";
import { gaugesFor } from "@/lib/reviews/present";
import type { MemberOutcome } from "@/lib/reviews/outcome";
import { categoryLabel, reviewHref, type ReviewListItem } from "@/lib/reviews/types";

const conditions = [
  { id: "blood_pressure" as const, label: "Blood pressure" },
  { id: "cholesterol" as const, label: "Cholesterol" },
];

const categories = [
  { id: "all", label: "All categories" },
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

const scienceLetters = new Set(["A", "B", "C", "D"]);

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
  const [openMenu, setOpenMenu] = useState<"category" | "sort" | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [gate, setGate] = useState<ReviewListItem | null>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLDialogElement>(null);
  const infoRef = useRef<HTMLDialogElement>(null);
  const categoryLabelText = categories.find((option) => option.id === category)?.label ?? "All categories";
  const sortLabel = sortOptions.find((option) => option.id === sort)?.label ?? "Science grade";

  useEffect(() => {
    if (!openMenu) {
      return;
    }

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !filtersRef.current?.contains(event.target)) {
        setOpenMenu(null);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openMenu]);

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

  useEffect(() => {
    const dialog = infoRef.current;

    if (!dialog) {
      return;
    }

    if (infoOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }

      dialog.querySelector<HTMLButtonElement>(".history-close")?.focus();
      return;
    }

    if (dialog.open) {
      dialog.close();
    }
  }, [infoOpen]);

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
      <div className="proof-title-row">
        <h1 className="page-title">Proof Board</h1>
        <button type="button" className="proof-info-btn" aria-label="About the Proof Board" onClick={() => setInfoOpen(true)}>
          <span aria-hidden="true">i</span>
        </button>
      </div>

      <div className="proof-scope" role="tablist" aria-label="Condition">
        {conditions.map((item) => (
          <button
            key={item.id}
            type="button"
            className="proof-scope-tab"
            role="tab"
            aria-selected={condition === item.id}
            onClick={() => setCondition(item.id)}
          >
            {item.id === "blood_pressure" ? <BloodPressureCuffIcon /> : <BloodTestTubeIcon />}
            {item.label}
          </button>
        ))}
      </div>

      <div className="proof-filters" ref={filtersRef}>
        <BoardMenu
          id="proof-category-menu"
          label="Category"
          current={categoryLabelText}
          options={[...categories]}
          open={openMenu === "category"}
          onOpenChange={(open) => setOpenMenu(open ? "category" : null)}
          onSelect={(id) => setCategory(id as (typeof categories)[number]["id"])}
        />
        <BoardMenu
          id="proof-sort-menu"
          label="Sort proof board"
          prefix="Sort by:"
          current={sortLabel}
          options={[...sortOptions]}
          open={openMenu === "sort"}
          onOpenChange={(open) => setOpenMenu(open ? "sort" : null)}
          onSelect={(id) => setSort(id as (typeof sortOptions)[number]["id"])}
        />
      </div>

      {guest || finished.length === 0 ? (
        <p className="proof-review-banner">
          <ClipIcon /> Open a challenge to leave a review.
        </p>
      ) : (
        <section className="stack" id="your-review" aria-labelledby="your-review-title">
          <h2 id="your-review-title">Your review</h2>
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
        </section>
      )}

      <section className="proof-rankings" aria-labelledby="top-reviewed">
        <h2 id="top-reviewed">Rankings</h2>
        {visible.length === 0 ? (
          <p className="card">{emptyCopy(category)}</p>
        ) : (
          <ul className="proof-rank-list">
            {visible.map((item, index) => (
              <li key={`${item.kind}-${item.slug}`}>
                {guest ? (
                  <button type="button" className="proof-rank-card" onClick={() => setGate(item)}>
                    <ProofRankCard item={item} rank={index + 1} condition={condition} />
                  </button>
                ) : (
                  <Link className="proof-rank-card" href={reviewHref(item)}>
                    <ProofRankCard item={item} rank={index + 1} condition={condition} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <dialog
        ref={infoRef}
        className="history-dialog"
        aria-labelledby="proof-info-title"
        onClose={() => setInfoOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setInfoOpen(false);
          }
        }}
      >
        <div className="history-head">
          <h2 id="proof-info-title">About the Proof Board</h2>
          <button type="button" className="history-close" onClick={() => setInfoOpen(false)}>
            Close
          </button>
        </div>
        <p>Challenges are ranked by research evidence and by what members report.</p>
        <p>
          <strong>Research</strong> is a science grade and the typical change reported in studies.
        </p>
        <p>
          <strong>Community</strong> is member ratings and outcomes after people finish the challenge.
        </p>
      </dialog>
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

function ProofRankCard({
  item,
  rank,
  condition,
}: {
  item: ReviewListItem;
  rank: number;
  condition: "blood_pressure" | "cholesterol";
}) {
  const photo = item.category === "med" || item.category === "supplement" ? null : challengePhoto(item.slug);
  const [grade, outcome, community, effect] = gaugesFor(item, true);
  const letter = scienceLetters.has(grade.value) ? grade.value : null;
  const scienceLine = compactScienceOutcome(outcome.value, condition);

  return (
    <>
      <span className="proof-rank-hero">
        <span className="proof-rank-media" aria-hidden="true">
          {item.category === "med" ? (
            <RxBottleIcon />
          ) : item.category === "supplement" ? (
            <OtcBottleIcon />
          ) : photo ? (
            <Photo src={photo.src} alt="" />
          ) : (
            <MissionArt slug={item.slug} variant="feature" />
          )}
        </span>
        <span className="proof-rank-copy">
          <strong>
            #{rank} {item.name}
          </strong>
          <span>{categoryLabel(item.category, item.type)}</span>
        </span>
        <span className="proof-rank-chevron" aria-hidden="true">
          <CardChevronIcon />
        </span>
      </span>
      <span className="proof-rank-stats">
        <span className="proof-rank-stat">
          <span className="proof-rank-stat-label">Research</span>
          <span className="proof-rank-stat-grade">
            {letter ? <span className="proof-grade-letter">{letter}</span> : null}
            <span>{letter ? "Science grade" : grade.value}</span>
          </span>
          {scienceLine ? <span className="proof-rank-stat-outcome">{scienceLine}</span> : null}
        </span>
        <span className="proof-rank-stat">
          <span className="proof-rank-stat-label">Community</span>
          <span className="proof-rank-stat-grade">{community.value}</span>
          <span className="proof-rank-stat-outcome">{shortCommunityOutcome(effect.value)}</span>
        </span>
      </span>
    </>
  );
}

function BoardMenu({
  id,
  label,
  prefix,
  current,
  options,
  open,
  onOpenChange,
  onSelect,
}: {
  id: string;
  label: string;
  prefix?: string;
  current: string;
  options: { id: string; label: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="proof-filter">
      <button
        type="button"
        className="proof-filter-btn"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => onOpenChange(!open)}
      >
        <span>
          {prefix ? <span className="proof-filter-prefix">{prefix} </span> : null}
          {current}
        </span>
        <ChevronIcon />
      </button>
      {open ? (
        <div id={id} className="proof-filter-pop catalog-sort-pop" role="menu" aria-label={label}>
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              className="catalog-sort-option"
              role="menuitemradio"
              aria-checked={option.label === current || option.id === current}
              onClick={() => {
                onSelect(option.id);
                onOpenChange(false);
              }}
            >
              <span>{option.label}</span>
              {option.label === current ? <CheckIcon /> : null}
            </button>
          ))}
        </div>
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

function compactScienceOutcome(value: string, condition: "blood_pressure" | "cholesterol") {
  if (!value || value === "Not reported yet") {
    return null;
  }

  const lines = value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const match =
    condition === "cholesterol"
      ? lines.find((line) => /LDL|HDL|TG|Total|mg\/dL/i.test(line) && !/mmHg/i.test(line))
      : lines.find((line) => /mmHg|BP:/i.test(line));
  const chosen = match ?? (lines.length === 1 ? lines[0] : null);

  if (!chosen) {
    return null;
  }

  return chosen
    .replace(/^(BP|LDL|HDL|TG|Total):\s*/i, "")
    .replace(/\s+to\s+/gi, "-")
    .replace(/\/↓/g, "/")
    .replace(/-↓/g, "-")
    .replace(/↓(?=\d)/g, "↓ ");
}

function shortCommunityOutcome(value: string) {
  return value === "Not enough data yet" ? "Not enough data" : value;
}

function ChevronIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m6 8 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CardChevronIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m7 5 6 5-6 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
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

function ClipIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M8.5 13.5 15 7a2.8 2.8 0 0 1 4 4l-8.2 8.3a4.2 4.2 0 0 1-6-6l8.5-8.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
