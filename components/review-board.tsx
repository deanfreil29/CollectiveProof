"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { ConditionToggle } from "@/components/condition-toggle";
import { MiniGauges } from "@/components/score-gauges";
import { gaugesFor } from "@/lib/reviews/present";
import { categoryLabel, reviewHref, type ReviewListItem } from "@/lib/reviews/types";

const categories = [
  { id: "all", label: "All" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "supplement", label: "Supplements" },
  { id: "med", label: "Meds" },
  { id: "procedure", label: "Procedures" },
] as const;

const sortOptions = [
  { id: "science", label: "Science grade" },
  { id: "scienceOutcome", label: "Science outcome" },
  { id: "member", label: "Community score" },
  { id: "effect", label: "Community outcome" },
] as const;

export function ReviewBoard({
  focus,
  items,
}: {
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  items: ReviewListItem[];
}) {
  const [condition, setCondition] = useState<"blood_pressure" | "cholesterol">(
    focus === "cholesterol" ? "cholesterol" : "blood_pressure",
  );
  const [category, setCategory] = useState<(typeof categories)[number]["id"]>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<(typeof sortOptions)[number]["id"]>("science");
  const [sortOpen, setSortOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) {
      return;
    }

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !filterRef.current?.contains(event.target)) {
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
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();

    return items
      .filter((item) => {
        const matchesCondition = item.conditions.includes(condition);
        const matchesCategory = category === "all" || (item.type !== "community" && item.category === category);
        const haystack = `${item.name} ${item.drugClass ?? ""}`.toLowerCase();
        return matchesCondition && matchesCategory && (!term || haystack.includes(term));
      })
      .sort((a, b) => compareReviews(a, b, sort));
  }, [category, condition, items, query, sort]);

  return (
    <div className="review-page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Proof Board</h1>
          <p className="page-kicker">Numbered from the strongest science grade. Switch the order to rank by another score.</p>
        </div>
        <div className="review-tools">
          <label className="search review-search">
            <span className="sr-only">Search reviews</span>
            <span className="search-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the proof board"
              type="search"
            />
            {query ? (
              <button className="review-search-clear" type="button" aria-label="Clear review search" onClick={() => setQuery("")}>
                <CloseIcon />
              </button>
            ) : null}
          </label>
          <div ref={filterRef} className="review-filter">
            <button
              className="review-filter-button"
              type="button"
              aria-expanded={sortOpen}
              aria-controls="review-sort-menu"
              onClick={() => setSortOpen((open) => !open)}
            >
              <FilterIcon />
              <span>Sort</span>
              <ChevronIcon />
            </button>
            {sortOpen ? (
              <div id="review-sort-menu" className="review-filter-menu">
                <div className="review-filter-menu-head">
                  <span>Rank by</span>
                  <button type="button" aria-label="Close sort menu" onClick={() => setSortOpen(false)}>
                    <CloseIcon />
                  </button>
                </div>
                {sortOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className="review-filter-option"
                    aria-pressed={sort === option.id}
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

      <section className="stack" aria-labelledby="top-reviewed">
        <h2 id="top-reviewed">Ranked challenges</h2>
        {visible.length === 0 ? (
          <p className="card">{emptyCopy(query, category)}</p>
        ) : (
          <div className="review-scroll">
            <div className="review-head" aria-hidden="true">
              <span>#</span>
              <span>Challenge</span>
              <span>Science grade</span>
              <span>Science outcome</span>
              <span>Community score</span>
              <span>Community outcome</span>
            </div>
            <ul className="review-list">
              {visible.map((item, index) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link className="review-row" href={reviewHref(item)}>
                    <span className="proof-rank">{index + 1}</span>
                    <span className="review-name">
                      <strong>{item.name}</strong>
                      <span className="badge-row">
                        <span className={item.type === "community" ? "badge badge-community" : "badge"}>
                          {categoryLabel(item.category, item.type)}
                        </span>
                        {item.drugClass ? <span className="badge">{item.drugClass}</span> : null}
                      </span>
                    </span>
                    <MiniGauges gauges={gaugesFor(item, true)} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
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

function FilterIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m6 8 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m6 6 8 8M14 6l-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m4 10 4 4 8-8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function emptyCopy(query: string, category: (typeof categories)[number]["id"]) {
  const trimmed = query.trim();

  if (trimmed) {
    return `No challenges match “${trimmed}”.`;
  }

  if (category === "all") {
    return "Nothing in this list yet.";
  }

  const label = categories.find((item) => item.id === category)?.label.toLowerCase() ?? "matching";

  return `No ${label} reviews yet.`;
}
