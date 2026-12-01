import Link from "next/link";

import { articleBlocks, loginHref, readTime, reviewedOn, sectionLabel } from "@/lib/learn/present";
import type { LearnArticle } from "@/lib/learn/types";

export function LearnAction({
  article,
  signedIn,
  block = false,
}: {
  article: LearnArticle;
  signedIn: boolean;
  block?: boolean;
}) {
  if (!article.actionHref || !article.actionLabel) {
    return null;
  }

  const href = signedIn ? article.actionHref : loginHref(article.actionHref);
  const className = `${article.actionType === "see_reviews" ? "btn-secondary" : "btn-primary"}${block ? " btn-block" : ""}`;

  return (
    <Link className={className} href={href}>
      {article.actionLabel}
    </Link>
  );
}

export function LearnArticleView({ article, signedIn }: { article: LearnArticle; signedIn: boolean }) {
  const minutes = readTime(article.minutes);
  const reviewed = reviewedOn(article.lastReviewed);
  const blocks = articleBlocks(article.body);

  return (
    <article className="learn-article stack">
      <Link className="back-link" href="/learn">
        ← Learn
      </Link>
      {article.draft ? (
        <p className="card">This draft is not public. It stays off Learn until a reviewer publishes it.</p>
      ) : null}
      {article.keyNumber ? <p className="key-number">{article.keyNumber}</p> : null}
      <h1 className="page-title">{article.title}</h1>
      <p className="stat-note">
        {sectionLabel(article.section)}
        {minutes ? ` · ${minutes}` : ""}
        {reviewed ? ` · Last reviewed ${reviewed}` : ""}
        {article.reviewer ? ` · Reviewed by ${article.reviewer}` : ""}
      </p>
      <div className="article-body">
        {blocks.map((block, index) =>
          block.type === "figure" ? (
            <figure key={`${index}-${block.src}`} className="learn-figure">
              {/* Source SVG served from public/learn. The app does not optimize graphics. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={block.src} alt={block.alt} />
            </figure>
          ) : (
            <p key={`${index}-${block.text.slice(0, 24)}`}>{block.text}</p>
          ),
        )}
      </div>
      {article.bottomLine ? (
        <div className="bottom-line">
          <strong>Bottom line</strong>
          <p>{article.bottomLine}</p>
        </div>
      ) : null}
      <LearnAction article={article} signedIn={signedIn} block />
      {article.sources.length > 0 ? (
        <section className="stack">
          <h2>Sources</h2>
          <ul className="source-list">
            {article.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} rel="noopener noreferrer" target="_blank">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
