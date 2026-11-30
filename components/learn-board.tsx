"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ConditionToggle } from "@/components/condition-toggle";
import { LearnAction } from "@/components/learn-article";
import { featuredArticle, matchesCondition, readTime } from "@/lib/learn/present";
import { learnSections, type LearnArticle, type LearnSection } from "@/lib/learn/types";

export function LearnBoard({
  articles,
  focus,
  signedIn,
  testing,
}: {
  articles: LearnArticle[];
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  signedIn: boolean;
  testing: boolean;
}) {
  const [condition, setCondition] = useState<"blood_pressure" | "cholesterol">(
    focus === "cholesterol" ? "cholesterol" : "blood_pressure",
  );
  const [section, setSection] = useState<LearnSection>("start_here");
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
  const featured = featuredArticle(visible, condition);
  const sectionArticles = visible.filter((article) => article.section === section);
  const listed =
    section === "start_here" ? sectionArticles.filter((article) => article.slug !== featured?.slug) : sectionArticles;
  const drafts = visible.some((article) => article.draft);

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

      {drafts ? (
        <p className="card">These guides are drafts. They are not on the public page.</p>
      ) : null}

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
              <p>
                {testing
                  ? "Guides stay drafts until a reviewer publishes them. Run the Phase 4 SQL first if needed, then run the Phase 5 Learn, Learn content, and Learn library migrations in the testing project."
                  : "Short guides will appear here after a reviewer approves them."}
              </p>
            </section>
          ) : (
            <section className="stack">
              {section === "start_here" && featured ? <FeaturedCard article={featured} /> : null}
              {section === "myth_vs_fact" ? (
                sectionArticles.length === 0 ? (
                  <EmptySection />
                ) : (
                  <div className="myth-row">
                    {sectionArticles.map((article) => (
                      <GuideCard key={article.slug} article={article} signedIn={signedIn} myth />
                    ))}
                  </div>
                )
              ) : listed.length === 0 && !(section === "start_here" && featured) ? (
                <EmptySection />
              ) : listed.length > 0 ? (
                <div className="learn-list">
                  {listed.map((article) => (
                    <GuideCard key={article.slug} article={article} signedIn={signedIn} />
                  ))}
                </div>
              ) : null}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function EmptySection() {
  return <p className="card">Nothing in this section yet.</p>;
}

function FeaturedCard({ article }: { article: LearnArticle }) {
  const minutes = readTime(article.minutes);

  return (
    <Link className="learn-featured" href={`/learn/${article.slug}`}>
      <span>
        <small>{minutes ? `FEATURED · ${minutes.toUpperCase()}` : "FEATURED"}</small>
        <strong>{article.title}</strong>
        {article.bottomLine ? <span>{article.bottomLine}</span> : null}
      </span>
      <TubeIcon />
    </Link>
  );
}

function GuideCard({
  article,
  signedIn,
  myth = false,
}: {
  article: LearnArticle;
  signedIn: boolean;
  myth?: boolean;
}) {
  const minutes = readTime(article.minutes);

  return (
    <article className="learn-card">
      {article.draft ? <span className="badge">Draft, not public</span> : null}
      <h2>
        <Link href={`/learn/${article.slug}`}>{article.title}</Link>
      </h2>
      {minutes ? <p className="stat-note">{minutes}</p> : null}
      {myth && article.bottomLine ? <p className="myth-line">{article.bottomLine}</p> : null}
      <LearnAction article={article} signedIn={signedIn} block />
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

function TubeIcon() {
  return (
    <svg className="learn-tube" width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
      <rect x="28" y="8" width="16" height="8" rx="3" fill="white" />
      <rect x="30" y="16" width="12" height="40" rx="6" fill="white" opacity="0.95" />
      <rect x="32" y="34" width="8" height="18" rx="4" fill="#EDE9FE" />
    </svg>
  );
}
