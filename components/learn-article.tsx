import Link from "next/link";

import { GuidePage } from "@/components/learn/guide-page";
import { LearnFigure } from "@/components/learn-figure";
import { LearnNewsletter } from "@/components/learn-newsletter";
import { learnCover } from "@/lib/learn/covers";
import { bpHubForArticle } from "@/lib/bp/learn";
import { ldlHubForArticle } from "@/lib/ldl/learn";
import { markerHubForArticle } from "@/lib/markers/learn";
import { guideForSlug } from "@/lib/learn/guides";
import { articleBlocks, loginHref, readTime, reviewedOn, sectionLabel, type ArticleBlock } from "@/lib/learn/present";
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
  const guide = guideForSlug(article.slug);

  if (guide) {
    return <GuidePage article={article} signedIn={signedIn} guide={guide} />;
  }

  const minutes = readTime(article.minutes);
  const reviewed = reviewedOn(article.lastReviewed);
  const cover = learnCover(article.slug);
  const blocks = visibleBlocks(articleBlocks(article.body), article.keyNumber);
  const valueHub = markerHubForArticle(article) ?? ldlHubForArticle(article) ?? bpHubForArticle(article);

  return (
    <article className="learn-article stack">
      <Link className="back-link" href="/learn">
        ← Learn
      </Link>
      {article.draft ? (
        <p className="card">This draft is not public. It stays off Learn until a reviewer publishes it.</p>
      ) : null}
      {cover ? (
        <figure className="learn-cover">
          {/* Stored in public/learn/covers, same pattern as challenge photos. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover.src} alt={cover.alt} />
        </figure>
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
        {blocks.map((block, index) => {
          if (block.type === "figure") {
            return <LearnFigure key={`${index}-${block.src}`} src={block.src} alt={block.alt} />;
          }

          if (block.type === "heading") {
            return <h2 key={`${index}-${block.text}`}>{block.text}</h2>;
          }

          if (block.type === "points") {
            return (
              <ul className="article-points" key={`${index}-points`}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          }

          if (block.type === "note") {
            return (
              <p className="article-note" key={`${index}-${block.text.slice(0, 24)}`}>
                {block.text}
              </p>
            );
          }

          return <p key={`${index}-${block.text.slice(0, 24)}`}>{block.text}</p>;
        })}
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
      {valueHub ? (
        <p className="ldl-learn-link">
          Looking up a number? Try <Link href={valueHub.href}>{valueHub.label}</Link>.
        </p>
      ) : null}
      {signedIn ? null : <LearnNewsletter source={article.slug} />}
    </article>
  );
}

function visibleBlocks(blocks: ArticleBlock[], keyNumber: string | null): ArticleBlock[] {
  const key = keyNumber?.trim();

  if (!key) {
    return blocks;
  }

  return blocks.flatMap((block): ArticleBlock[] => {
    if (block.type === "points") {
      const items = block.items.filter((item) => item !== key);

      if (items.length >= 2) {
        return [{ type: "points" as const, items }];
      }

      if (items.length === 1) {
        return [{ type: "paragraph" as const, text: items[0] }];
      }

      return [];
    }

    if ((block.type === "paragraph" || block.type === "note") && block.text === key) {
      return [];
    }

    return [block];
  });
}
