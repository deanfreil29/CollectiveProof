"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { BloodPressureCuffIcon, BloodTestTubeIcon } from "@/components/condition-icons";
import { MissionArt } from "@/components/mission-art";
import { withYouCopy, withYouShortCopy } from "@/lib/engagement/present";
import { homeChallengeCopy } from "@/lib/missions/home-card";
import { publishScienceScore } from "@/lib/missions/science-grades";
import type { CatalogMission, MemberMission } from "@/lib/missions/types";
import { emptyScore } from "@/lib/reviews/present";
import type { ReviewListItem, Scorecard } from "@/lib/reviews/types";

type Filter = "all" | "mine" | "blood_pressure" | "cholesterol";

const sortOptions = [
  { id: "impact", label: "Highest impact", group: "list" },
  { id: "shortest", label: "Shortest", group: "list" },
  { id: "name", label: "Name", group: "list" },
  { id: "science", label: "Highest science score", group: "score" },
  { id: "community", label: "Highest community score", group: "score" },
  { id: "effect", label: "Highest community effect", group: "score" },
] as const;

type Sort = (typeof sortOptions)[number]["id"];

const lipidTargets = new Set(["ldl", "hdl", "triglycerides", "total_cholesterol"]);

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
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("impact");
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
    const listed = missions.filter((mission) => matchesQuery(mission.name, term) && matchesCatalog(mission, filter, joinedSlugs));

    return [...listed].sort((a, b) => compareMissions(a, b, sort, scores));
  }, [filter, joinedKey, missions, scores, sort, term]);

  return (
    <div className="catalog-page">
      <header className="catalog-hero-copy">
        <h1 className="page-title">Challenges</h1>
        <p className="catalog-lead">
          Science and community-backed challenges to improve your health today
        </p>
      </header>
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
          placeholder="Search"
          type="search"
        />
        {query ? (
          <button type="button" aria-label="Clear challenge search" onClick={() => setQuery("")}>
            Clear
          </button>
        ) : null}
      </label>
      <Link className="btn-primary catalog-propose" href="/missions/propose">
        <PlusIcon /> Propose challenge
      </Link>
      <div className="catalog-filters" role="group" aria-label="Filter challenges">
        <FilterChip pressed={filter === "all"} onClick={() => setFilter("all")}>
          All ({missions.length})
        </FilterChip>
        <FilterChip pressed={filter === "mine"} onClick={() => setFilter("mine")}>
          My challenges ({yours.length})
        </FilterChip>
        <FilterChip pressed={filter === "blood_pressure"} onClick={() => setFilter("blood_pressure")}>
          <BloodPressureCuffIcon /> Blood pressure ({missions.filter((mission) => isBloodPressure(mission)).length})
        </FilterChip>
        <FilterChip pressed={filter === "cholesterol"} onClick={() => setFilter("cholesterol")}>
          <BloodTestTubeIcon /> Cholesterol ({missions.filter((mission) => isCholesterol(mission)).length})
        </FilterChip>
      </div>
      <SortMenu sort={sort} onSort={setSort} />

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

const catalogBelongingExample: Record<string, number> = {
  "30-minute-daily-walk": 24,
  "build-a-dash-plate": 31,
};

function catalogWithYou(mission: CatalogMission, enrollment: MemberMission | undefined) {
  const live = mission.withYou || enrollment?.withYou || 0;
  const example = catalogBelongingExample[mission.slug] ?? 0;

  return Math.max(live, example);
}

function ChallengeCard({
  mission,
  enrollment,
}: {
  mission: CatalogMission;
  enrollment: MemberMission | undefined;
}) {
  const count = catalogWithYou(mission, enrollment);
  const enrolled = enrollment?.status === "active";
  const withYou = withYouCopy(count, enrolled);
  const withYouShort = withYouShortCopy(count, enrolled);

  return (
    <article className="protocol-tile">
      <Link className="protocol-tile-main" href={`/missions/${mission.slug}`}>
        <span className="protocol-art">
          <MissionArt slug={mission.slug} variant="feature" />
        </span>
        <span className="protocol-body">
          <strong>{mission.name}</strong>
          {withYou ? <span className="belonging-note belonging-full">{withYou}</span> : null}
          {withYouShort ? <span className="belonging-note belonging-short">{withYouShort}</span> : null}
        </span>
      </Link>
      <div className="protocol-action">
        {enrollment ? (
          <Link className="check-in-protocol" href={`/missions/${mission.slug}`}>
            {catalogAction(enrollment)}
          </Link>
        ) : (
          <Link className="view-protocol" href={`/missions/${mission.slug}`}>
            View challenge
          </Link>
        )}
      </div>
    </article>
  );
}

function SortMenu({ sort, onSort }: { sort: Sort; onSort: (sort: Sort) => void }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const current = sortOptions.find((option) => option.id === sort)?.label ?? "Sort";

  useEffect(() => {
    if (!open) {
      return;
    }

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="catalog-sort-menu" ref={menuRef}>
      <button
        type="button"
        className="catalog-sort-button"
        aria-expanded={open}
        aria-controls="challenge-sort-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span>Sort</span>
        <span className="catalog-sort-current">{current}</span>
        <ChevronIcon />
      </button>
      {open ? (
        <div id="challenge-sort-menu" className="catalog-sort-pop" role="menu" aria-label="Sort challenges">
          {sortOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className="catalog-sort-option"
              role="menuitemradio"
              aria-checked={sort === option.id}
              onClick={() => {
                onSort(option.id);
                setOpen(false);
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

function matchesCatalog(mission: CatalogMission, filter: Filter, joinedSlugs: Set<string>) {
  if (filter === "mine") {
    return joinedSlugs.has(mission.slug);
  }

  if (filter === "blood_pressure") {
    return isBloodPressure(mission);
  }

  if (filter === "cholesterol") {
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

  return impactRank(scoreFor(scores, b)) - impactRank(scoreFor(scores, a)) || byName;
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

function impactRank(score: Scorecard | undefined) {
  const grades: Record<string, number> = { A: 4, B: 3, C: 2, D: 1 };
  const grade = grades[score?.science ?? ""] ?? 0;
  const clean = score?.clean;
  const change =
    clean?.ready && clean.medianPercent !== undefined
      ? score?.lowerIsBetter
        ? -clean.medianPercent
        : clean.medianPercent
      : 0;

  return grade * 1000 + change;
}

function catalogAction(enrollment: MemberMission) {
  const copy = homeChallengeCopy(enrollment);

  if (!copy.done) {
    return "Check in";
  }

  return copy.action;
}

function scoreFor(scores: ReviewListItem[], mission: CatalogMission) {
  const found = scores.find((item) => item.kind === "mission" && item.slug === mission.slug)?.score;

  return publishScienceScore(mission.slug, mission.type, found ?? emptyScore(mission.target !== "hdl"));
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
