import Link from "next/link";

import { bpHubForArticle } from "@/lib/bp/learn";
import {
  BELL,
  SCALE_BANDS as BP_SCALE_BANDS,
  SCALE_TICKS as BP_SCALE_TICKS,
  bpScalePosition,
} from "@/lib/bp/evidence";
import { BandScale } from "@/components/ldl/band-scale";
import { BellCurve, LdlBellCurve } from "@/components/ldl/ldl-graphics";
import { GuideBarChart, GuideStackBar } from "@/components/learn/guide-charts";
import { GuideProcessArt } from "@/components/learn/guide-graphics";
import { GuideText } from "@/components/learn/guide-text";
import { LearnNewsletter } from "@/components/learn-newsletter";
import { Photo } from "@/components/photo";
import { learnCover } from "@/lib/learn/covers";
import type { GuideBlock, GuideSpec } from "@/lib/learn/guides/types";
import { ldlHubForArticle } from "@/lib/ldl/learn";
import { markerHubForArticle } from "@/lib/markers/learn";
import { SCALE_BANDS, SCALE_TICKS, scalePosition } from "@/lib/ldl/evidence";
import { loginHref, sectionLabel } from "@/lib/learn/present";
import { isLinkableChallenge } from "@/lib/missions/live";
import { challengeName } from "@/lib/missions/names";
import type { LearnArticle } from "@/lib/learn/types";

const GUIDE_SCALE = SCALE_BANDS.map((band) => ({ ...band, id: band.bandId, tone: band.bandId }));
const GUIDE_BP_SCALE = [...BP_SCALE_BANDS];

export function GuidePage({
  article,
  signedIn,
  guide,
}: {
  article: LearnArticle;
  signedIn: boolean;
  guide: GuideSpec;
}) {
  const cover = learnCover(article.slug);
  const valueHub = markerHubForArticle(article) ?? ldlHubForArticle(article) ?? bpHubForArticle(article);

  return (
    <article className="ldl-page">
      <nav className="ldl-crumb" aria-label="Breadcrumb">
        <Link href="/learn">Learn</Link>
        <span aria-hidden="true"> › </span>
        <span>{sectionLabel(article.section)}</span>
        <span aria-hidden="true"> › </span>
        <span>{guide.title}</span>
      </nav>
      <h1>{guide.title}</h1>
      <p className="ldl-kicker">{guide.kicker}</p>
      {cover ? (
        <figure className="guide-photo">
          <Photo src={cover.src} alt={cover.alt} priority />
        </figure>
      ) : null}

      <div className="ldl-hero card">
        <div className="ldl-hero-top guide-hero-top">
          <p className="ldl-hero-value">
            <strong>{guide.heroValue}</strong>
            {guide.heroUnit ? <span> {guide.heroUnit}</span> : null}
          </p>
          <div className="ldl-hero-side">
            <p className="ldl-hero-mmol">{guide.heroSide}</p>
          </div>
        </div>
        <section aria-labelledby="guide-means-title">
          <h2 id="guide-means-title">{guide.meaningTitle}</h2>
          {guide.meaning.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>
              <GuideText text={paragraph} />
            </p>
          ))}
        </section>
      </div>

      {guide.blocks.map((block) => (
        <GuideBlockView key={blockKey(block)} block={block} />
      ))}

      <section className="ldl-block" aria-labelledby="guide-sources-title">
        <h2 id="guide-sources-title">Sources</h2>
        <ul className="source-list">
          {guide.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noopener noreferrer" target="_blank">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {article.actionHref && article.actionLabel ? (
        <Link
          className={`${article.actionType === "see_reviews" ? "btn-secondary" : "btn-primary"} btn-block`}
          href={signedIn ? article.actionHref : loginHref(article.actionHref)}
        >
          {article.actionLabel}
        </Link>
      ) : null}
      {valueHub ? (
        <p className="ldl-learn-link">
          Looking up a number? Try <Link href={valueHub.href}>{valueHub.label}</Link>.
        </p>
      ) : null}
      <p className="ldl-legal">
        This page summarizes published guidelines and studies; Collective Proof does not give medical advice. Do not
        stop or change prescribed medicines without your clinician.
      </p>
      {signedIn ? null : <LearnNewsletter source={article.slug} />}
    </article>
  );
}

function GuideBlockView({ block }: { block: GuideBlock }) {
  if (block.type === "prose") {
    return (
      <section className="ldl-block card">
        {block.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>
            <GuideText text={paragraph} />
          </p>
        ))}
      </section>
    );
  }

  if (block.type === "photo") {
    return (
      <figure className="guide-photo">
        <Photo src={block.photo.src} alt={block.photo.alt} />
        <figcaption className="ldl-note">
          <GuideText text={block.photo.caption} />
        </figcaption>
      </figure>
    );
  }

  if (block.type === "scale") {
    return (
      <section className="ldl-block card" aria-labelledby={block.id}>
        <h2 id={block.id}>{block.title}</h2>
        {block.lede ? (
          <p className="ldl-lede">
            <GuideText text={block.lede} />
          </p>
        ) : null}
        <BandScale
          value={block.value}
          currentId={block.currentId}
          bands={block.kind === "bp" ? GUIDE_BP_SCALE : GUIDE_SCALE}
          ticks={block.kind === "bp" ? BP_SCALE_TICKS : SCALE_TICKS}
          position={block.kind === "bp" ? bpScalePosition : scalePosition}
        />
      </section>
    );
  }

  if (block.type === "compare") {
    return (
      <section className="ldl-compare" aria-labelledby={block.id}>
        {block.kind === "bp" ? (
          <BellCurve
            value={block.value}
            min={BELL.min}
            max={BELL.max}
            mean={BELL.mean}
            sd={BELL.sd}
            labels={block.value != null ? [120, block.value] : [120, 140]}
            label={
              block.value != null && block.percentile != null
                ? `Bell curve of US adult systolic blood pressure with ${block.value} marked. About ${block.percentile} percent of adults are below this value.`
                : "Bell curve of US adult systolic blood pressure."
            }
          />
        ) : (
          <LdlBellCurve value={block.value} percentile={block.percentile} />
        )}
        <div>
          <h2 id={block.id}>{block.title}</h2>
          <p className="ldl-compare-lead">{block.lead}</p>
          <p className="ldl-note">
            <GuideText text={block.note} />
          </p>
        </div>
      </section>
    );
  }

  if (block.type === "cards") {
    return (
      <section className="ldl-block" aria-labelledby={block.id}>
        <h2 id={block.id}>{block.title}</h2>
        {block.lede ? (
          <p className="ldl-lede">
            <GuideText text={block.lede} />
          </p>
        ) : null}
        <div className="ldl-limits">
          {block.cards.map((card) => (
            <article key={card.title} className="ldl-limit card">
              <GuideProcessArt kind={card.graphic} />
              <h3>{card.title}</h3>
              <p>
                <GuideText text={card.body} />
              </p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (block.type === "stack") {
    return (
      <section className="ldl-block card" aria-labelledby={block.id}>
        <h2 id={block.id}>{block.title}</h2>
        {block.lede ? (
          <p className="ldl-lede">
            <GuideText text={block.lede} />
          </p>
        ) : null}
        <GuideStackBar stack={block.stack} />
        {block.stack.footnote ? (
          <p className="ldl-footnote">
            <GuideText text={block.stack.footnote} />
          </p>
        ) : null}
      </section>
    );
  }

  if (block.type === "table") {
    return (
      <section className="ldl-block card" aria-labelledby={block.id}>
        <h2 id={block.id}>{block.title}</h2>
        {block.lede ? (
          <p className="ldl-lede">
            <GuideText text={block.lede} />
          </p>
        ) : null}
        <div className="ldl-table-wrap">
          <table className="ldl-table">
            <thead>
              <tr>
                {block.table.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) =>
                    index === 0 ? (
                      <th key={cell} scope="row">
                        <GuideText text={cell} />
                      </th>
                    ) : (
                      <td key={`${row[0]}-${index}`}>
                        <GuideText text={cell} />
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {block.table.footnote ? (
          <p className="ldl-footnote">
            <GuideText text={block.table.footnote} />
          </p>
        ) : null}
      </section>
    );
  }

  if (block.type === "chart") {
    return (
      <section className="ldl-block card" aria-labelledby={block.id}>
        <h2 id={block.id}>{block.title}</h2>
        {block.lede ? (
          <p className="ldl-lede">
            <GuideText text={block.lede} />
          </p>
        ) : null}
        <GuideBarChart chart={block.chart} />
        {block.chart.footnote ? (
          <p className="ldl-footnote">
            <GuideText text={block.chart.footnote} />
          </p>
        ) : null}
      </section>
    );
  }

  if (block.type === "callout") {
    const className = block.kind === "fh" ? "ldl-fh" : "ldl-green";

    return (
      <section className={className} aria-labelledby={block.id}>
        <h2 id={block.id}>{block.title}</h2>
        {block.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>
            <GuideText text={paragraph} />
          </p>
        ))}
        {block.bullets && block.bullets.length > 0 ? (
          <>
            {block.kind === "fh" ? (
              <p>
                <strong>Ask your clinician about FH if any of these apply:</strong>
              </p>
            ) : null}
            <ul>
              {block.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        ) : null}
      </section>
    );
  }

  if (block.type === "questions") {
    return (
      <section className="ldl-block" aria-labelledby={block.id}>
        <h2 id={block.id}>{block.title}</h2>
        <ol className="ldl-questions">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section className="ldl-block" aria-labelledby={block.id}>
      <h2 id={block.id}>{block.title}</h2>
      <div className="ldl-challenges">
        {block.items.filter((item) => isLinkableChallenge(item.slug)).map((item) => (
          <Link key={item.slug} className="ldl-challenge card" href={`/missions/${item.slug}`}>
            <strong>{challengeName(item.name, item.slug)}</strong>
            <span>
              Trials: <GuideText text={item.trials} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function blockKey(block: GuideBlock) {
  if (block.type === "photo") {
    return block.photo.src;
  }

  if (block.type === "prose") {
    return block.paragraphs[0] ?? "prose";
  }

  return block.id;
}
