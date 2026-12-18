import Link from "next/link";
import type { ReactNode } from "react";

import { BandScale } from "@/components/ldl/band-scale";
import {
  BellCurve,
  CalculatedGraphic,
  LipoproteinGraphic,
  PlaqueGraphic,
  SnapshotGraphic,
} from "@/components/ldl/ldl-graphics";
import { MARKER_LIST, bandFor, displayedPercentile, scalePosition } from "@/lib/markers";
import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  MARKER_UPDATED,
  MEMBERS_NEEDED,
} from "@/lib/markers/shared";
import type { MarkerRow, MarkerSpec } from "@/lib/markers/types";
import { isLinkableChallenge } from "@/lib/missions/live";
import { challengeName } from "@/lib/missions/names";

export function MarkerValuePage({
  spec,
  value,
  signedIn,
}: {
  spec: MarkerSpec;
  value: number | null;
  signedIn: boolean;
}) {
  const band = value != null ? bandFor(value, spec.bands) : undefined;
  const percentile = value != null ? displayedPercentile(value, spec.percentilePoints) : null;
  const unitLabel = spec.id === "lpa" ? "nmol/L" : spec.units[0]?.label ?? "mg/dL";
  const logHref = signedIn ? "/missions/log" : "/signup?next=/missions/log";
  const urgent = value != null && spec.calloutShowWhen(value);
  const calloutLead = spec.calloutLead(value);
  const calcId = `${spec.id}-calc-title`;

  const compare = (
    <section className="ldl-compare" aria-labelledby={`${spec.id}-compare-title`}>
      <BellCurve
        value={value ?? undefined}
        min={spec.compareMin}
        max={spec.compareMax}
        mean={spec.compareMean}
        sd={spec.compareSd}
        labels={value != null ? [...spec.compareLabels, value] : spec.compareLabels}
        label={
          value != null && percentile != null
            ? `Bell curve of US adult ${spec.shortName} with ${value} marked.`
            : `Bell curve of US adult ${spec.shortName}.`
        }
      />
      <div>
        <h2 id={`${spec.id}-compare-title`}>Compared with other US adults</h2>
        <p className="ldl-compare-lead">
          {percentile != null
            ? spec.compareHigherIs === "marker"
              ? `This ${spec.shortName} is higher than about ${percentile}% of US adults`
              : `This number is higher than about ${percentile}% of US adults`
            : spec.compareUnmarked}
        </p>
        <p className="ldl-note">
          Estimated from{" "}
          <a href={spec.compareSourceUrl} rel="noopener noreferrer" target="_blank">
            {spec.compareSourceLabel}
          </a>
          {". Percentiles are DRAFT until the cardiologist reviews them."}
        </p>
      </div>
    </section>
  );

  const callout = (
    <section className="ldl-fh" aria-labelledby={`${spec.id}-callout-title`}>
      <h2 id={`${spec.id}-callout-title`}>{spec.calloutTitle}</h2>
      {calloutLead ? <p>{calloutLead}</p> : null}
      {spec.calloutBody.map((paragraph) => (
        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
      ))}
      {spec.calloutList ? (
        <ul>
          {spec.calloutList.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );

  return (
    <div className="ldl-embed">
      <div className="ldl-hero card">
        {value != null && band ? (
          <div className="ldl-hero-top">
            <p className="ldl-hero-value">
              <strong>{value}</strong>
              <span> {unitLabel}</span>
            </p>
            <div className="ldl-hero-side">
              {spec.secondary(value, spec.defaultUnit) ? (
                <p className="ldl-hero-mmol">{spec.secondary(value, spec.defaultUnit)}</p>
              ) : null}
              <p className={`ldl-pill ldl-pill-${band.tone}`}>
                {band.name} ({band.range})
              </p>
            </div>
          </div>
        ) : null}
        <BandScale
          value={value ?? undefined}
          currentId={band?.id}
          bands={spec.bands}
          ticks={spec.ticks}
          position={(item) => scalePosition(item, spec.scaleMin, spec.scaleMax)}
        />
        {compare}
        {urgent || value == null ? callout : null}
        <section aria-labelledby={`${spec.id}-means-title`}>
          <h2 id={`${spec.id}-means-title`}>
            {value != null
              ? `What ${spec.id === "tg" ? "a" : "an"} ${spec.shortName} of ${value} ${unitLabel} means`
              : `What ${spec.shortName} means`}
          </h2>
          <p>
            <MeaningText text={value != null ? spec.meaningFor(value) : spec.genericMeaning} />
          </p>
        </section>
        <section aria-labelledby={`${spec.id}-goals-title`}>
          <h2 id={`${spec.id}-goals-title`}>{spec.goalsTitle}</h2>
          <div className="ldl-table-wrap">
            <table className="ldl-table">
              <thead>
                <tr>
                  <th scope="col">{spec.goalColumn}</th>
                  <th scope="col">Who it&apos;s for</th>
                  <th scope="col">{spec.resultColumn}</th>
                </tr>
              </thead>
              <tbody>
                {spec.goals.map((row) => (
                  <tr key={row.goal}>
                    <th scope="row">{row.goal}</th>
                    <td>{row.who}</td>
                    <td className="ldl-emph">{spec.goalResult(row, value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {urgent || value == null ? null : callout}

      <RowSection
        id={`${spec.id}-lifestyle`}
        title={spec.lifestyleTitle(value)}
        lede={spec.lifestyleLede}
        changeColumn="Change"
        dropColumn="Average change in trials"
        expectedColumn={`Possible expected new ${spec.shortName}`}
        rows={spec.lifestyleRows}
        value={value}
        href={`#${calcId}`}
        noun={spec.noun}
        summary={value != null ? spec.lifestyleSummary(value) : null}
        emptySummary={
          value == null && spec.lifestyleRows.some((row) => row.needsValue !== false) ? (
            <p className="ldl-summary">
              <a href={`#${calcId}`}>Enter your {spec.noun} above</a> to see possible expected new numbers.
            </p>
          ) : null
        }
      />

      <RowSection
        id={`${spec.id}-meds`}
        title={spec.medicineTitle}
        lede={spec.medicineLede}
        changeColumn="Option"
        dropColumn="What trials found"
        expectedColumn={`Possible expected new ${spec.shortName}`}
        rows={spec.medicineRows}
        value={value}
        href={`#${calcId}`}
        noun={spec.noun}
        note={spec.medicineNote}
        emptySummary={
          value == null && spec.medicineRows.some((row) => row.needsValue !== false) ? (
            <p className="ldl-summary">
              <a href={`#${calcId}`}>Enter your {spec.noun} above</a> to see possible expected new numbers.
            </p>
          ) : null
        }
      />

      <section className="ldl-block" aria-labelledby={`${spec.id}-limits-title`}>
        <h2 id={`${spec.id}-limits-title`}>{spec.limitsTitle}</h2>
        <div className="ldl-limits">
          {spec.limits.map((limit) => (
            <article key={limit.title} className="ldl-limit card">
              <LimitArt art={limit.art} />
              <h3>{limit.title}</h3>
              <p>{limit.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ldl-green" aria-labelledby={`${spec.id}-longer-title`}>
        <h2 id={`${spec.id}-longer-title`}>{spec.longerTitle}</h2>
        <p>{value != null ? spec.longerFor(value) : spec.longerGeneric}</p>
      </section>

      <section className="ldl-members card" aria-labelledby={`${spec.id}-members-title`}>
        <h2 id={`${spec.id}-members-title`}>
          {value != null ? `What members starting near ${value} tried` : "What members tried"}
        </h2>
        {spec.logMetric ? (
          <>
            <p>
              Not enough members here yet: 0 of {MEMBERS_NEEDED} results needed. Log your {spec.noun} to help build this
              page.
            </p>
            <Link className="btn-primary" href={logHref}>
              Log a reading
            </Link>
          </>
        ) : (
          <p>
            Not enough members here yet: 0 of {MEMBERS_NEEDED} results needed. Collective Proof does not log {spec.shortName}{" "}
            yet, so this block stays empty.
          </p>
        )}
      </section>

      <section className="ldl-block" aria-labelledby={`${spec.id}-challenges-title`}>
        <h2 id={`${spec.id}-challenges-title`}>Challenges for this gap</h2>
        <div className="ldl-challenges">
          {spec.challenges
            .filter((challenge) => isLinkableChallenge(challenge.slug))
            .map((challenge) => (
            <Link key={challenge.slug} className="ldl-challenge card" href={`/missions/${challenge.slug}`}>
              <strong>{challengeName(challenge.name, challenge.slug)}</strong>
              <span>Trials: {challenge.trials}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="ldl-block" aria-labelledby={`${spec.id}-questions-title`}>
        <h2 id={`${spec.id}-questions-title`}>Questions to bring to your visit</h2>
        <ol className="ldl-questions">
          {(value != null ? spec.questionsFor(value) : spec.genericQuestions).map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
      </section>

      <section className="ldl-block" aria-labelledby={`${spec.id}-also-title`}>
        <h2 id={`${spec.id}-also-title`}>Related numbers</h2>
        <div className="ldl-chips">
          <Link className="ldl-chip" href="/ldl">
            LDL
          </Link>
          {MARKER_LIST.filter((item) => item.id !== spec.id).map((item) => (
            <Link key={item.id} className="ldl-chip" href={item.path}>
              {item.shortName}
            </Link>
          ))}
        </div>
      </section>

      <section className="ldl-block" aria-labelledby={`${spec.id}-sources-title`}>
        <h2 id={`${spec.id}-sources-title`}>Sources</h2>
        <ul className="source-list">
          {spec.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noopener noreferrer" target="_blank">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function RowSection({
  id,
  title,
  lede,
  changeColumn,
  dropColumn,
  expectedColumn,
  rows,
  value,
  href,
  noun,
  summary,
  emptySummary,
  note,
}: {
  id: string;
  title: string;
  lede: string;
  changeColumn: string;
  dropColumn: string;
  expectedColumn: string;
  rows: MarkerRow[];
  value: number | null;
  href: string;
  noun: string;
  summary?: string | null;
  emptySummary?: ReactNode;
  note?: string;
}) {
  const wait = value == null && rows.some((row) => row.needsValue !== false);

  return (
    <section className="ldl-block card" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <p className="ldl-lede">
        <MeaningText text={lede} />
      </p>
      <div className="ldl-table-wrap">
        <table className="ldl-table">
          <thead>
            <tr>
              <th scope="col">{changeColumn}</th>
              <th scope="col">{dropColumn}</th>
              <th scope="col">{expectedColumn}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.change}>
                <th scope="row">{row.change}</th>
                <td>{row.trialDrop}</td>
                {wait ? (
                  index === 0 ? (
                    <td rowSpan={rows.length} className="ldl-need-value">
                      <a href={href}>Enter your {noun} above</a> to see possible new numbers.
                    </td>
                  ) : null
                ) : (
                  <td>{row.expected(value ?? 0)}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {summary ? (
        <p className="ldl-summary">
          <strong>{summary}</strong>
        </p>
      ) : (
        emptySummary
      )}
      {note ? <p className="ldl-note">{note}</p> : null}
    </section>
  );
}

function LimitArt({ art }: { art: "snapshot" | "calculated" | "lipoprotein" | "plaque" }) {
  if (art === "calculated") {
    return <CalculatedGraphic />;
  }

  if (art === "lipoprotein") {
    return <LipoproteinGraphic />;
  }

  if (art === "plaque") {
    return <PlaqueGraphic />;
  }

  return <SnapshotGraphic />;
}

function MeaningText({ text }: { text: string }) {
  const parts = text.split(GUIDELINE_SHORT);

  if (parts.length === 1) {
    return text;
  }

  return (
    <>
      {parts.map((part, index) => (
        <span key={`${part}-${index}`}>
          {index > 0 ? (
            <a href={GUIDELINE_URL} rel="noopener noreferrer" target="_blank">
              {GUIDELINE_SHORT}
            </a>
          ) : null}
          {part}
        </span>
      ))}
    </>
  );
}

export function markerKicker() {
  return (
    <>
      Last updated {MARKER_UPDATED} · Summarizes the{" "}
      <a href={GUIDELINE_URL} rel="noopener noreferrer" target="_blank">
        {GUIDELINE_FULL}
      </a>{" "}
      and published studies
    </>
  );
}
