"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ConditionToggle } from "@/components/condition-toggle";
import { learnCover } from "@/lib/learn/covers";
import { matchesCondition, readTime } from "@/lib/learn/present";
import {
  LEARN_BOARD_SECTIONS,
  SCIENCE_PAGES,
  sciencePageHits,
  type LearnBoardSection,
  type SciencePage,
} from "@/lib/learn/science";
import { learnSections, type LearnArticle } from "@/lib/learn/types";

export function LearnBoard({
  articles,
  focus,
}: {
  articles: LearnArticle[];
  focus: "blood_pressure" | "cholesterol" | "both" | null;
}) {
  const [condition, setCondition] = useState<"blood_pressure" | "cholesterol">(
    focus === "cholesterol" ? "cholesterol" : "blood_pressure",
  );
  const [section, setSection] = useState<LearnBoardSection>("science");
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = useMemo(
    () => articles.filter((article) => matchesCondition(article, condition)),
    [articles, condition],
  );
  const results = useMemo(() => {
    if (!term) {
      return { articles: [] as LearnArticle[], science: [] as SciencePage[] };
    }

    return {
      articles: visible.filter((article) =>
        `${article.title} ${article.keyNumber ?? ""} ${article.bottomLine ?? ""}`.toLowerCase().includes(term),
      ),
      science: sciencePageHits(term),
    };
  }, [term, visible]);
  const sectionArticles = visible.filter((article) => article.section === section);
  const searching = Boolean(term);

  return (
    <div className="review-page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Learn</h1>
          <p className="page-kicker">Short guides that end in something you can do.</p>
        </div>
        <label className="search learn-search">
          <span className="sr-only">Search guides</span>
          <SearchIcon />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search guides"
            type="search"
          />
          {query ? (
            <button className="search-clear" type="button" aria-label="Clear guide search" onClick={() => setQuery("")}>
              <ClearIcon />
            </button>
          ) : null}
        </label>
      </div>

      <ConditionToggle condition={condition} onChange={setCondition} />

      {searching ? (
        <section className="stack">
          <h2>Results</h2>
          {results.science.length === 0 && results.articles.length === 0 ? (
            <p className="card">No guides for “{query.trim()}” yet.</p>
          ) : (
            <div className="learn-list">
              {results.science.map((page) => (
                <ScienceCard key={page.id} page={page} />
              ))}
              {results.articles.map((article) => (
                <GuideCard key={article.slug} article={article} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="chip-row" role="group" aria-label="Guide sections">
            {LEARN_BOARD_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="chip"
                aria-pressed={section === item.id}
                onClick={() => setSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {section === "science" ? (
            <section className="stack" aria-labelledby="learn-section-science">
              <h2 id="learn-section-science" className="sr-only">
                Science
              </h2>
              <div className="learn-list">
                {SCIENCE_PAGES.map((page) => (
                  <ScienceCard key={page.id} page={page} />
                ))}
              </div>
            </section>
          ) : visible.length === 0 ? (
            <section className="card mission-empty">
              <h2>Nothing published yet</h2>
              <p>Short guides will appear here after a reviewer approves them.</p>
            </section>
          ) : (
            <section className="stack" aria-labelledby={`learn-section-${section}`}>
              <h2 id={`learn-section-${section}`} className="sr-only">
                {learnSections.find((item) => item.id === section)?.label}
              </h2>
              {sectionArticles.length === 0 ? (
                <p className="card">Nothing in this section yet.</p>
              ) : (
                <div className="learn-list">
                  {sectionArticles.map((article) => (
                    <GuideCard key={article.slug} article={article} />
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function ScienceCard({ page }: { page: SciencePage }) {
  return (
    <article className="learn-card">
      <Link className="learn-card-link" href={page.href}>
        <span className="learn-card-visual">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/learn/covers/science-${page.id}.jpg`} alt="" />
        </span>
        <span className="learn-card-copy">
          <h2>{page.title}</h2>
          <p className="learn-card-blurb">{page.blurb}</p>
        </span>
      </Link>
    </article>
  );
}

function GuideCard({ article }: { article: LearnArticle }) {
  const minutes = readTime(article.minutes);
  const cover = learnCover(article.slug);

  return (
    <article className="learn-card">
      <Link className="learn-card-link" href={`/learn/${article.slug}`}>
        {cover ? (
          <span className="learn-card-visual">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover.src} alt="" />
          </span>
        ) : null}
        <span className="learn-card-copy">
          <h2>{article.title}</h2>
          {minutes ? <p className="stat-note">{minutes}</p> : null}
        </span>
      </Link>
    </article>
  );
}

function SearchIcon() {
  return (
    <span className="search-icon" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function ClearIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
      <path d="m6 6 8 8M14 6l-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
