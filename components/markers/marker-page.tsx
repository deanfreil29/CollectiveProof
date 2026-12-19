import type { ReactNode } from "react";

import { BandScale } from "@/components/ldl/band-scale";
import {
  BellCurve,
  CalculatedGraphic,
  LipoproteinGraphic,
  PlaqueGraphic,
  SnapshotGraphic,
} from "@/components/ldl/ldl-graphics";
import { RecommendedChallenge } from "@/components/learn/recommended-challenge";
import { bandFor, displayedPercentile, scalePosition } from "@/lib/markers";
import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL, MARKER_UPDATED } from "@/lib/markers/shared";
import type { MarkerRow, MarkerSpec } from "@/lib/markers/types";
import { isLinkableChallenge } from "@/lib/missions/live";

function compareLeadFor(spec: MarkerSpec, value: number, percentile: number) {
  const name =
    spec.id === "tg" ? "triglyceride" : spec.id === "apob" ? "ApoB" : spec.id === "hdl" ? "HDL" : "Lp(a)";
  const article = spec.id === "tg" ? "A" : "An";

  return `${article} ${name} of ${value} is higher than about ${percentile}% of US adults`;
}

export function MarkerValuePage({
  spec,
  value,
  signedIn: _signedIn,
}: {
  spec: MarkerSpec;
  value: number | null;
  signedIn: boolean;
}) {
  const band = value != null ? bandFor(value, spec.bands) : undefined;
  const percentile = value != null ? displayedPercentile(value, spec.percentilePoints) : null;
  const unitLabel = spec.id === "lpa" ? "nmol/L" : spec.units[0]?.label ?? "mg/dL";
  const calloutLead = spec.calloutLead(value);
  const calcId = `${spec.id}-calc-title`;
  const recommended = spec.challenges.filter((challenge) => isLinkableChallenge(challenge.slug)).slice(0, 3);
  const compareLead =
    value != null && percentile != null ? compareLeadFor(spec, value, percentile) : spec.compareUnmarked;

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
        <p className="ldl-compare-lead">{compareLead}</p>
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
              <p className={`ldl-pill ldl-pill-${band.tone}`}>{band.name}</p>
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
        <RecommendedChallenge items={recommended} />
        <section aria-labelledby={`${spec.id}-goals-title`}>
          <h2 id={`${spec.id}-goals-title`}>{spec.goalsTitle}</h2>
          {spec.goalsLede ? (
            <p className="ldl-lede">
              <MeaningText text={spec.goalsLede} />
            </p>
          ) : null}
          <div className="ldl-table-wrap">
            <table className="ldl-table ldl-table-simple">
              <thead>
                <tr>
                  <th scope="col">Goal</th>
                  <th scope="col">What the guideline says</th>
                </tr>
              </thead>
              <tbody>
                {spec.goals.map((row) => (
                  <tr key={row.goal}>
                    <th scope="row">{row.goal}</th>
                    <td>{row.who}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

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

      {callout}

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
