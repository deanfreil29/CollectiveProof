"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { BloodPressureCuffIcon, BloodTestTubeIcon } from "@/components/condition-icons";
import { MissionArt } from "@/components/mission-art";
import { bpSortKey, cholesterolSortKey, compareTuple } from "@/lib/evidence/effects";
import { catalogOutcomeParts } from "@/lib/missions/science-change";
import { publishScienceScore } from "@/lib/missions/science-grades";
import type { CatalogMission, MemberMission } from "@/lib/missions/types";
import { emptyScore } from "@/lib/reviews/present";
import type { ReviewListItem, Scorecard } from "@/lib/reviews/types";

type Scope = "all" | "mine";
type ConditionFilter = "all" | "blood_pressure" | "cholesterol";

const sortOptions = [
  { id: "science", label: "Highest science score", group: "score" },
  { id: "largest-bp", label: "Largest BP change", group: "list" },
  { id: "largest-ldl", label: "Largest LDL change", group: "list" },
  { id: "shortest", label: "Shortest", group: "list" },
  { id: "name", label: "Name", group: "list" },
  { id: "community", label: "Highest community score", group: "score" },
  { id: "effect", label: "Highest community effect", group: "score" },
] as const;

type Sort = (typeof sortOptions)[number]["id"];

const lipidTargets = new Set(["ldl", "hdl", "triglycerides", "total_cholesterol"]);

const FEATURED_SLUGS = [
  "psyllium-10g-a-day",
  "30-minute-daily-walk",
  "build-a-dash-plate",
  "try-the-portfolio-diet",
] as const;

export function FindMissions({
  missions,
  enrollments,
  scores = [],
}: {
  missions: CatalogMission[];
  enrollments: MemberMission[];
  scores?: ReviewListItem[];
}) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [condition, setCondition] = useState<ConditionFilter>("all");
  const [sort, setSort] = useState<Sort>("science");
  const [sortOpen, setSortOpen] = useState(false);
  const yours = enrollments.filter((mission) => mission.status === "active" || mission.status === "completed");
  const joinedKey = yours
    .map((mission) => mission.slug)
    .sort()
    .join("|");
  const term = query.trim().toLowerCase();
  const enrollmentBySlug = new Map<string, MemberMission>();
  for (const mission of enrollments) {
    const current = enrollmentBySlug.get(mission.slug);
    if (!current || mission.status === "active") {
      enrollmentBySlug.set(mission.slug, mission);
    }
  }

  const curated = useMemo(() => {
    const joinedSlugs = new Set(joinedKey ? joinedKey.split("|") : []);
    const listed = missions.filter(
      (mission) => matchesQuery(mission.name, term) && matchesCatalog(mission, scope, condition, joinedSlugs),
    );

    return [...listed].sort((a, b) => compareMissions(a, b, sort, scores));
  }, [condition, joinedKey, missions, scope, scores, sort, term]);

  const featured = FEATURED_SLUGS.map((slug) => missions.find((mission) => mission.slug === slug)).filter(
    (mission): mission is CatalogMission => {
      if (!mission) {
        return false;
      }

      if (condition === "blood_pressure") {
        return isBloodPressure(mission);
      }

      if (condition === "cholesterol") {
        return isCholesterol(mission);
      }

      return true;
    },
  );
  const showFeatured = scope === "all" && term.length === 0 && featured.length > 0;

  return (
    <div className="catalog-page">
      <header className="catalog-hero-copy">
        <div className="catalog-title-row">
          <h1 className="page-title">Challenges</h1>
          <Link className="catalog-propose-link" href="/missions/propose">
            + Propose
          </Link>
        </div>
      </header>
      <div className="catalog-scope" role="tablist" aria-label="Challenge lists">
        <button
          type="button"
          className="catalog-scope-tab"
          role="tab"
          aria-selected={scope === "all"}
          onClick={() => setScope("all")}
        >
          All challenges ({missions.length})
        </button>
        <button
          type="button"
          className="catalog-scope-tab"
          role="tab"
          aria-selected={scope === "mine"}
          onClick={() => setScope("mine")}
        >
          My challenges ({yours.length})
        </button>
      </div>
      <div className="catalog-toolbar-row">
        <div className="catalog-search-row">
          <label className="search find-search catalog-search">
            <span className="sr-only">Search challenges</span>
            <span className="search-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search challenges"
              type="search"
            />
            {query ? (
              <button type="button" aria-label="Clear challenge search" onClick={() => setQuery("")}>
                Clear
              </button>
            ) : null}
          </label>
          <button
            type="button"
            className="catalog-filter-btn"
            aria-label="Sort challenges"
            aria-expanded={sortOpen}
            aria-controls="challenge-sort-menu"
            onClick={() => setSortOpen((value) => !value)}
          >
            <SlidersIcon />
          </button>
        </div>
        <div className="catalog-filters" role="group" aria-label="Filter by condition">
          <FilterChip
            pressed={condition === "blood_pressure"}
            onClick={() =>
              setCondition((value) => {
                const next = value === "blood_pressure" ? "all" : "blood_pressure";
                setSort(next === "blood_pressure" ? "largest-bp" : next === "all" ? "science" : sort);
                return next;
              })
            }
          >
            <BloodPressureCuffIcon /> Blood pressure
            <span className="catalog-chip-count">({missions.filter((mission) => isBloodPressure(mission)).length})</span>
          </FilterChip>
          <FilterChip
            pressed={condition === "cholesterol"}
            onClick={() =>
              setCondition((value) => {
                const next = value === "cholesterol" ? "all" : "cholesterol";
                setSort(next === "cholesterol" ? "largest-ldl" : next === "all" ? "science" : sort);
                return next;
              })
            }
          >
            <BloodTestTubeIcon /> Cholesterol
            <span className="catalog-chip-count">({missions.filter((mission) => isCholesterol(mission)).length})</span>
          </FilterChip>
        </div>
        <div className="catalog-meta">
          <p className="catalog-count">{curated.length} challenges</p>
          <SortMenu
            sort={sort}
            condition={condition}
            onSort={setSort}
            open={sortOpen}
            onOpenChange={setSortOpen}
          />
        </div>
      </div>

      {showFeatured ? (
        <section className="catalog-section" aria-labelledby="featured-challenges-title">
          <div className="catalog-section-head">
            <h2 id="featured-challenges-title">Featured</h2>
          </div>
          <div className="catalog-grid catalog-grid-squares catalog-grid-featured">
            {featured.map((mission) => (
              <ChallengeCard
                key={mission.id}
                mission={mission}
                enrollment={enrollmentBySlug.get(mission.slug)}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="catalog-section" aria-label="Challenges">
        {curated.length === 0 ? (
          <p className="catalog-empty">
            {term ? (
              <>
                No challenges for “{query.trim()}” yet.{" "}
                <Link href={`/missions/propose?name=${encodeURIComponent(query.trim())}`}>Propose it.</Link>
              </>
            ) : (
              "No challenges in this group yet."
            )}
          </p>
        ) : (
          <div className="catalog-grid catalog-grid-squares">
            {curated.map((mission) => (
              <ChallengeCard
                key={mission.id}
                mission={mission}
                enrollment={enrollmentBySlug.get(mission.slug)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function catalogWithYou(mission: CatalogMission, enrollment: MemberMission | undefined) {
  return mission.withYou || enrollment?.withYou || 0;
}

function ChallengeCard({
  mission,
  enrollment,
}: {
  mission: CatalogMission;
  enrollment: MemberMission | undefined;
}) {
  const count = catalogWithYou(mission, enrollment);
  const outcome = catalogOutcomeParts(mission.slug, mission.target);
  const members =
    count > 0 ? `${count} ${count === 1 ? "participant" : "participants"}` : null;

  return (
    <article className="protocol-tile">
      <Link className="protocol-tile-main" href={`/missions/${mission.slug}`}>
        <span className="protocol-art">
          <MissionArt slug={mission.slug} variant="feature" />
          {members ? (
            <span className="catalog-members">
              <PeopleIcon />
              {members}
            </span>
          ) : null}
        </span>
        <span className="protocol-body">
          <strong>{mission.name}</strong>
          {outcome ? (
            <span className="catalog-outcome">
              {outcome.metric ? `${outcome.metric} ` : ""}
              {outcome.amount}
            </span>
          ) : (
            <span />
          )}
          <span className="catalog-card-go" aria-hidden="true">
            <CardArrowIcon />
          </span>
        </span>
      </Link>
    </article>
  );
}

function visibleSortOptions(condition: ConditionFilter) {
  return sortOptions.filter((option) => {
    if (option.id === "largest-bp") {
      return condition === "blood_pressure";
    }

    if (option.id === "largest-ldl") {
      return condition === "cholesterol";
    }

    return true;
  });
}

function SortMenu({
  sort,
  condition,
  onSort,
  open,
  onOpenChange,
}: {
  sort: Sort;
  condition: ConditionFilter;
  onSort: (sort: Sort) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const options = visibleSortOptions(condition);
  const current = options.find((option) => option.id === sort)?.label ?? "Sort";

  useEffect(() => {
    if (!open) {
      return;
    }

    function closeOnOutsideClick(event: PointerEvent) {
      if (!(event.target instanceof Node)) {
        return;
      }

      if (menuRef.current?.contains(event.target)) {
        return;
      }

      if (event.target instanceof Element && event.target.closest(".catalog-filter-btn")) {
        return;
      }

      onOpenChange(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [onOpenChange, open]);

  return (
    <div className="catalog-sort-menu" ref={menuRef}>
      <button
        type="button"
        className="catalog-sort-button"
        aria-expanded={open}
        aria-controls="challenge-sort-menu"
        onClick={() => onOpenChange(!open)}
      >
        <span className="catalog-sort-current">{current}</span>
        <ChevronIcon />
      </button>
      {open ? (
        <div id="challenge-sort-menu" className="catalog-sort-pop" role="menu" aria-label="Sort challenges">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              className="catalog-sort-option"
              role="menuitemradio"
              aria-checked={sort === option.id}
              onClick={() => {
                onSort(option.id);
                onOpenChange(false);
              }}
            >
              <span>{option.label}</span>
              {sort === option.id ? <CheckIcon /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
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

function FilterChip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className="catalog-chip" aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}

function matchesQuery(name: string, term: string) {
  return !term || name.toLowerCase().includes(term);
}

function matchesCatalog(
  mission: CatalogMission,
  scope: Scope,
  condition: ConditionFilter,
  joinedSlugs: Set<string>,
) {
  if (scope === "mine" && !joinedSlugs.has(mission.slug)) {
    return false;
  }

  if (condition === "blood_pressure") {
    return isBloodPressure(mission);
  }

  if (condition === "cholesterol") {
    return isCholesterol(mission);
  }

  return true;
}

function isBloodPressure(mission: CatalogMission) {
  return mission.conditions.includes("blood_pressure") || mission.target === "blood_pressure";
}

function isCholesterol(mission: CatalogMission) {
  return mission.conditions.includes("cholesterol") || lipidTargets.has(mission.target);
}

function compareMissions(a: CatalogMission, b: CatalogMission, sort: Sort, scores: ReviewListItem[]) {
  const byName = a.name.localeCompare(b.name);

  if (sort === "name") {
    return byName;
  }

  if (sort === "shortest") {
    return a.days - b.days || byName;
  }

  if (sort === "science") {
    return comparePresent(scienceRank(scoreFor(scores, a)), scienceRank(scoreFor(scores, b))) || byName;
  }

  if (sort === "community") {
    return comparePresent(communityRank(scoreFor(scores, a)), communityRank(scoreFor(scores, b))) || byName;
  }

  if (sort === "effect") {
    return comparePresent(effectRank(scoreFor(scores, a)), effectRank(scoreFor(scores, b))) || byName;
  }

  if (sort === "largest-bp") {
    return compareTuple(bpSortKey(a.slug), bpSortKey(b.slug)) || byName;
  }

  if (sort === "largest-ldl") {
    return compareTuple(cholesterolSortKey(a.slug), cholesterolSortKey(b.slug)) || byName;
  }

  return comparePresent(scienceRank(scoreFor(scores, a)), scienceRank(scoreFor(scores, b))) || byName;
}

function scienceRank(score: Scorecard | undefined) {
  const ranks: Record<string, number> = { A: 4, B: 3, C: 2, D: 1 };

  return ranks[score?.science ?? ""] ?? null;
}

function communityRank(score: Scorecard | undefined) {
  if (score?.stars == null || score.starCount < 1) {
    return null;
  }

  return score.stars;
}

function effectRank(score: Scorecard | undefined) {
  const clean = score?.clean;

  if (!score || !clean?.ready || clean.medianPercent === undefined || clean.medianAbsolute === undefined) {
    return null;
  }

  return score.lowerIsBetter ? -clean.medianPercent : clean.medianPercent;
}

function comparePresent(left: number | null, right: number | null) {
  if (left === right) {
    return 0;
  }

  if (left === null) {
    return 1;
  }

  if (right === null) {
    return -1;
  }

  return right - left;
}

function scoreFor(scores: ReviewListItem[], mission: CatalogMission) {
  const found = scores.find((item) => item.kind === "mission" && item.slug === mission.slug)?.score;

  return publishScienceScore(mission.slug, mission.type, found ?? emptyScore(mission.target !== "hdl"));
}

function SlidersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="9" cy="7" r="2.2" fill="#fffcfb" stroke="currentColor" strokeWidth="2" />
      <circle cx="15" cy="17" r="2.2" fill="#fffcfb" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="8" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M4.1 18.8c.45-2.9 2.4-4.4 4.9-4.4s4.45 1.5 4.9 4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="16.6" cy="9.1" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M13.4 18.8c.35-2.1 1.8-3.3 4-3.3 2.15 0 3.65 1.2 4 3.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CardArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 6l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
