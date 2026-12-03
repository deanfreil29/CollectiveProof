"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ConditionToggle } from "@/components/condition-toggle";
import { LearnAction } from "@/components/learn-article";
import { learnCover } from "@/lib/learn/covers";
import { matchesCondition, readTime } from "@/lib/learn/present";
import { learnSections, type LearnArticle, type LearnSection } from "@/lib/learn/types";

export function LearnBoard({
  articles,
  focus,
  signedIn,
}: {
  articles: LearnArticle[];
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  signedIn: boolean;
}) {
  const [condition, setCondition] = useState<"blood_pressure" | "cholesterol">(
    focus === "cholesterol" ? "cholesterol" : "blood_pressure",
  );
  const [section, setSection] = useState<LearnSection>("diet");
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = useMemo(
    () => articles.filter((article) => matchesCondition(article, condition)),
    [articles, condition],
  );
  const results = useMemo(() => {
    if (!term) {
      return [];
    }

    return visible.filter((article) =>
      `${article.title} ${article.keyNumber ?? ""} ${article.bottomLine ?? ""}`.toLowerCase().includes(term),
    );
  }, [term, visible]);
  const sectionArticles = visible.filter((article) => article.section === section);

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

      {term ? (
        <section className="stack">
          <h2>Results</h2>
          {results.length === 0 ? (
            <p className="card">No guides for “{query.trim()}” yet.</p>
          ) : (
            <div className="learn-list">
              {results.map((article) => (
                <GuideCard key={article.slug} article={article} signedIn={signedIn} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="chip-row" role="group" aria-label="Guide sections">
            {learnSections.map((item) => (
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

          {visible.length === 0 ? (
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
                    <GuideCard key={article.slug} article={article} signedIn={signedIn} />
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

function GuideCard({ article, signedIn }: { article: LearnArticle; signedIn: boolean }) {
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
      {article.actionType === "see_reviews" ? (
        <div className="learn-card-action">
          <LearnAction article={article} signedIn={signedIn} block />
        </div>
      ) : null}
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
