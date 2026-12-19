import Link from "next/link";
import type { ReactNode } from "react";

import { BpCuffGraphic, BpSnapshotGraphic, OfficeHomeGraphic, OrganGraphic } from "@/components/bp/bp-graphics";
import { BandScale } from "@/components/ldl/band-scale";
import { BellCurve } from "@/components/ldl/ldl-graphics";
import { RecommendedChallenge } from "@/components/learn/recommended-challenge";
import { MedicalDisclaimer } from "@/components/status-screens";
import {
  AHA_CRISIS_URL,
  BAND_TONE,
  BELL,
  BP_CHALLENGES,
  BPLTTC_URL,
  BP_SOURCES,
  BP_UPDATED,
  BP_GOAL_ROWS,
  GUIDELINE_2017_URL,
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  LAW_2003_URL,
  LAW_2009_URL,
  LIFESTYLE_ROWS,
  MEDICINE_ROWS,
  NHANES_URL,
  NHLBI_LOW_URL,
  SCALE_BANDS,
  SCALE_TICKS,
  SPRINT_URL,
  SSASS_URL,
  bpBandCopy,
  bpChallengesFor,
  bpCopyForReading,
  bpHubForReading,
  bpHubForValue,
  bpLifestyleSummary,
  bpLongerMatters,
  bpScalePosition,
  displayedBpPercentile,
  exampleDiastolic,
  lifestyleExpected,
  medicineExpected,
  usesHighEffects,
  type BpHub,
} from "@/lib/bp/evidence";
import type { BpCohort } from "@/lib/bp/cohort";
import { isLinkableChallenge } from "@/lib/missions/live";

const LINKED_PHRASES: { text: string; href: string }[] = [
  { text: GUIDELINE_SHORT, href: GUIDELINE_URL },
  { text: "National Heart, Lung, and Blood Institute", href: NHLBI_LOW_URL },
  { text: "Blood Pressure Lowering Treatment Trialists' analysis", href: BPLTTC_URL },
  { text: "SPRINT trial", href: SPRINT_URL },
  { text: "American Heart Association", href: AHA_CRISIS_URL },
];

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  );
}

function NeedNumberCell({ rows, href, noun }: { rows: number; href: string; noun: string }) {
  return (
    <td rowSpan={rows} className="ldl-need-value">
      <a href={href}>Enter your {noun} above</a> to see possible new numbers.
    </td>
  );
}

/** Links each known source name in a sentence to its source. */
function Linked({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let rest = text;
  let key = 0;

  while (rest) {
    let hit: { index: number; phrase: (typeof LINKED_PHRASES)[number] } | null = null;

    for (const phrase of LINKED_PHRASES) {
      const index = rest.indexOf(phrase.text);
      if (index >= 0 && (!hit || index < hit.index)) {
        hit = { index, phrase };
      }
    }

    if (!hit) {
      parts.push(rest);
      break;
    }

    if (hit.index > 0) {
      parts.push(rest.slice(0, hit.index));
    }

    parts.push(
      <External key={key} href={hit.phrase.href}>
        {hit.phrase.text}
      </External>,
    );
    key += 1;
    rest = rest.slice(hit.index + hit.phrase.text.length);
  }

  return <>{parts}</>;
}

export function BpValuePage({
  value,
  signedIn: _signedIn,
  cohort: _cohort,
  diastolic,
  variant = "page",
}: {
  value: number | null;
  signedIn: boolean;
  cohort: BpCohort;
  diastolic?: number;
  variant?: "page" | "embed";
}) {
  const entered = value != null && diastolic != null;
  const dbp = value == null ? null : entered ? diastolic : exampleDiastolic(value);
  const hub =
    value == null ? null : entered && dbp != null ? bpHubForReading(value, dbp) : bpHubForValue(value);

  if (value != null && !hub) {
    return null;
  }

  const percentile = value != null ? displayedBpPercentile(value) : null;
  const copy = value == null ? null : entered && dbp != null ? bpCopyForReading(value, dbp) : bpBandCopy(value);
  const lifestyle = value != null ? bpLifestyleSummary(value) : null;
  const longer = value != null ? bpLongerMatters(value) : null;
  const recommended = (value != null ? bpChallengesFor(value) : BP_CHALLENGES)
    .filter((challenge) => isLinkableChallenge(challenge.slug))
    .slice(0, 3);
  const embed = variant === "embed";
  const Wrapper = embed ? "div" : "article";

  const compare = (
    <section className="ldl-compare" aria-labelledby="bp-compare-title">
      <BellCurve
        value={value ?? undefined}
        min={BELL.min}
        max={BELL.max}
        mean={BELL.mean}
        sd={BELL.sd}
        labels={value != null ? [120, value, 140] : [120, 140]}
        label={
          value != null && percentile != null
            ? `Bell curve of US adult systolic blood pressure with ${value} marked. About ${percentile} percent of adults are below this value.`
            : "Bell curve of US adult systolic blood pressure."
        }
      />
      <div>
        <h2 id="bp-compare-title">Compared with other US adults</h2>
        <p className="ldl-compare-lead">
          {percentile != null
            ? `A systolic BP of ${value} is higher than about ${percentile}% of US adults`
            : "US adult systolic pressure is spread around 122 mmHg. Enter your reading to see where you sit."}
        </p>
        <p className="ldl-note">
          Estimated from the CDC&apos;s <External href={NHANES_URL}>NHANES</External> blood pressure measurements of
          adults 18 and older, which include people already taking blood pressure medicine.
        </p>
      </div>
    </section>
  );

  const urgent = <BpUrgentBox lead={copy?.urgentLead ?? null} />;

  return (
    <Wrapper className={embed ? "ldl-embed" : "ldl-page"}>
      {embed || !hub || value == null ? null : (
        <>
          <nav className="ldl-crumb" aria-label="Breadcrumb">
            <Link href="/learn">Learn</Link>
            <span aria-hidden="true"> › </span>
            <span>Blood pressure values</span>
            <span aria-hidden="true"> › </span>
            <span className="ldl-crumb-tail">
              <Link href={`/bp/${hub.slug}`}>{hub.crumb}</Link>
              <span aria-hidden="true"> › </span>
              <span>{value}</span>
            </span>
          </nav>
          <h1>
            BP {value}/{dbp} mmHg: what it means and what can lower it
          </h1>
          <p className="ldl-kicker">
            Last updated {BP_UPDATED} · Summarizes the <External href={GUIDELINE_URL}>{GUIDELINE_FULL}</External> and
            published studies
          </p>
        </>
      )}

      <div className="ldl-hero card">
        {value != null && hub && dbp != null ? (
          <div className="ldl-hero-top">
            <p className="ldl-hero-value">
              <strong>
                {value}/{dbp}
              </strong>
              <span> mmHg</span>
            </p>
            <div className="ldl-hero-side">
              <p className={`ldl-pill ldl-pill-${BAND_TONE[hub.bandId]}`}>
                {hub.name}
              </p>
            </div>
          </div>
        ) : null}
        {value != null && !entered && dbp != null ? (
          <p className="ldl-note">
            This page is about the top (systolic) number, {value}. {dbp} is an example bottom number under 80, so the
            category shown comes from {value} alone. A bottom number of 80 or higher can put a reading in a higher
            category.
          </p>
        ) : null}
        <BandScale
          value={value ?? undefined}
          currentId={hub?.bandId}
          bands={SCALE_BANDS}
          ticks={SCALE_TICKS}
          position={bpScalePosition}
        />
        {compare}
        {value != null && value > 180 ? <p className="ldl-clinician">See a clinician.</p> : null}
        <RecommendedChallenge items={recommended} />
        <section aria-labelledby="bp-goals-title">
          <h2 id="bp-goals-title">What should your blood pressure be?</h2>
          <p className="ldl-lede">
            The <External href={GUIDELINE_URL}>{GUIDELINE_SHORT}</External> goal is <strong>under 130/80</strong> for
            adults with high blood pressure. That is the same goal with diabetes or chronic kidney disease.
          </p>
          <div className="ldl-table-wrap">
            <table className="ldl-table ldl-table-simple">
              <thead>
                <tr>
                  <th scope="col">Goal</th>
                  <th scope="col">What the guideline says</th>
                </tr>
              </thead>
              <tbody>
                {BP_GOAL_ROWS.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">{row.label}</th>
                    <td>
                      <Linked text={row.who} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="ldl-block card" aria-labelledby="bp-lifestyle-title">
        <h2 id="bp-lifestyle-title">
          {value != null
            ? `How much could a top number of ${value} drop with lifestyle changes?`
            : "How much could the top number drop with lifestyle changes?"}
        </h2>
        <p className="ldl-lede">
          Averages from controlled trials, compiled in the{" "}
          <External href={GUIDELINE_2017_URL}>2017 ACC/AHA guideline</External>, with the DASH range from the{" "}
          <External href={GUIDELINE_URL}>2025 AHA/ACC guideline</External>, and from the{" "}
          <External href={SSASS_URL}>SSaSS</External> salt substitute trial. Drops are larger in people with high blood
          pressure, so pages from 130 up use those averages
          {value != null && !usesHighEffects(value)
            ? "; this page uses the averages for people without high blood pressure."
            : "."}{" "}
          Individual results vary, and stacked changes add up to less than the sum.
        </p>
        <div className="ldl-table-wrap">
          <table className="ldl-table">
            <thead>
              <tr>
                <th scope="col">Change</th>
                <th scope="col">Average drop in top number in trials (mmHg)</th>
                <th scope="col">Possible expected new top number with lifestyle change (mmHg)</th>
              </tr>
            </thead>
            <tbody>
              {LIFESTYLE_ROWS.map((row, index) => (
                <tr key={row.change}>
                  <th scope="row">{row.change}</th>
                  <td>{row.trialDrop}</td>
                  {value != null ? (
                    <td>{lifestyleExpected(row, value)}</td>
                  ) : index === 0 ? (
                    <NeedNumberCell rows={LIFESTYLE_ROWS.length} href="#bp-calc-title" noun="reading" />
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {lifestyle ? (
          <p className="ldl-summary">
            <strong>{lifestyle.text}</strong>
          </p>
        ) : (
          <p className="ldl-summary">
            <a href="#bp-calc-title">Enter your reading above</a> to see possible expected new numbers for each change.
          </p>
        )}
      </section>

      <section className="ldl-block card" aria-labelledby="bp-meds-title">
        <h2 id="bp-meds-title">Medicines, in perspective</h2>
        <p className="ldl-lede">
          Typical reductions at standard dose from placebo-controlled trials, pooled by{" "}
          <External href={LAW_2009_URL}>Law, Morris and Wald (BMJ 2009)</External>. The{" "}
          <External href={GUIDELINE_URL}>{GUIDELINE_SHORT}</External> lists thiazide-type diuretics, ACE inhibitors,
          ARBs and calcium channel blockers as first-choice medicines. Any medicine decision belongs with your
          clinician.
          {value != null && value < 130
            ? " The guideline does not recommend blood pressure medicine for most people at this level; these figures are for reference."
            : ""}
        </p>
        <div className="ldl-table-wrap">
          <table className="ldl-table">
            <thead>
              <tr>
                <th scope="col">Option</th>
                <th scope="col">Typical drop in top number (mmHg)</th>
                <th scope="col">Possible expected new top number with medicine (mmHg)</th>
              </tr>
            </thead>
            <tbody>
              {MEDICINE_ROWS.map((row, index) => (
                <tr key={row.option}>
                  <th scope="row">{row.option}</th>
                  <td>{row.trialDrop}</td>
                  {value != null ? (
                    <td>{medicineExpected(row, value)}</td>
                  ) : index === 0 ? (
                    <NeedNumberCell rows={MEDICINE_ROWS.length} href="#bp-calc-title" noun="reading" />
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {value == null ? (
          <p className="ldl-summary">
            <a href="#bp-calc-title">Enter your reading above</a> to see possible expected new numbers for each option.
          </p>
        ) : null}
        <p className="ldl-note">
          Reductions are average drops compared with placebo, measured from an average starting top number of about 154
          mmHg. Drops tend to be larger from higher starting pressures and smaller from lower ones. Combination figures
          come from <External href={LAW_2003_URL}>Law et al. (BMJ 2003)</External>, which found that the effects of
          medicines from different classes add together.
        </p>
      </section>

      <section className="ldl-block" aria-labelledby="bp-limits-title">
        <h2 id="bp-limits-title">What one number cannot tell you</h2>
        <div className="ldl-limits">
          <article className="ldl-limit card">
            <BpSnapshotGraphic />
            <h3>It is a snapshot</h3>
            <p>
              Blood pressure changes from minute to minute. The guideline bases a diagnosis on the average of 2 or
              more readings taken on 2 or more occasions.
            </p>
          </article>
          <article className="ldl-limit card">
            <BpCuffGraphic />
            <h3>Technique moves it</h3>
            <p>
              Cuff size, posture, a full bladder and talking can each shift a reading. The guideline recommends a
              validated device and a set routine.
            </p>
          </article>
          <article className="ldl-limit card">
            <OfficeHomeGraphic />
            <h3>The office can mislead</h3>
            <p>
              Some people read high only in the office (white-coat) or only outside it (masked). The guideline
              recommends home or 24-hour readings to confirm.
            </p>
          </article>
          <article className="ldl-limit card">
            <OrganGraphic />
            <h3>It cannot show organ effects</h3>
            <p>
              The guideline recommends basic tests, such as kidney function, a urine albumin test and an ECG, when high
              blood pressure is found.
            </p>
          </article>
        </div>
      </section>

      <section className="ldl-green" aria-labelledby="bp-longer-title">
        <h2 id="bp-longer-title">Why lower, for longer, matters</h2>
        <p>
          In the <External href={BPLTTC_URL}>Blood Pressure Lowering Treatment Trialists&apos; analysis</External> of 48
          trials, each 5 mmHg lower systolic pressure cut major heart attacks, strokes and heart failure by about 10%,
          whether or not people started with high blood pressure.
          {longer?.personal ?? ""}
        </p>
      </section>

      {urgent}

      <BpSources />
      {embed ? null : <BpLegal />}
    </Wrapper>
  );
}

function BpUrgentBox({ lead }: { lead: string | null }) {
  return (
    <section className="ldl-fh" aria-labelledby="bp-urgent-title">
      <h2 id="bp-urgent-title">When is a high reading urgent?</h2>
      {lead ? (
        <p>
          <Linked text={lead} />
        </p>
      ) : null}
      <p>
        The <External href={AHA_CRISIS_URL}>American Heart Association</External> advises that if your blood pressure
        is higher than 180/120, you wait a few minutes and test again. If it is still that high and you have none of
        the symptoms below, contact your health care professional.
      </p>
      <p>
        <strong>Call 911 if a reading that high comes with any of these:</strong>
      </p>
      <ul>
        <li>Chest pain</li>
        <li>Shortness of breath</li>
        <li>Back pain</li>
        <li>Numbness or weakness</li>
        <li>Change in vision</li>
        <li>Difficulty speaking</li>
      </ul>
      <p>
        The <External href={GUIDELINE_URL}>{GUIDELINE_SHORT}</External> calls readings above 180/120 severe
        hypertension, and treats new organ damage, such as a heart attack, stroke or kidney injury, as a hypertensive
        emergency.
      </p>
    </section>
  );
}

function BpSources() {
  return (
    <section className="ldl-block" aria-labelledby="bp-sources-title">
      <h2 id="bp-sources-title">Sources</h2>
      <ul className="source-list">
        {BP_SOURCES.map((source) => (
          <li key={source.url}>
            <External href={source.url}>{source.label}</External>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BpLegal() {
  return (
    <>
      <p className="ldl-legal">
        This page summarizes published guidelines and studies; Collective Proof does not give medical advice. Do not
        stop or change prescribed medicines without your clinician.
      </p>
      <MedicalDisclaimer />
    </>
  );
}

export function BpHubPage({ hub }: { hub: BpHub }) {
  const values = Array.from({ length: hub.max - hub.min + 1 }, (_, index) => hub.min + index);

  return (
    <article className="ldl-page">
      <nav className="ldl-crumb" aria-label="Breadcrumb">
        <Link href="/learn">Learn</Link>
        <span aria-hidden="true"> › </span>
        <span>Blood pressure values</span>
        <span aria-hidden="true"> › </span>
        <span>{hub.crumb}</span>
      </nav>
      <h1>{hub.hubTitle}</h1>
      <p className="ldl-kicker">
        Last updated {BP_UPDATED} · Summarizes the <External href={GUIDELINE_URL}>{GUIDELINE_FULL}</External> and
        published studies
      </p>
      <p>
        <Linked text={hub.hubKicker} />
      </p>
      <p>
        Each page is a look-up for one whole-number top (systolic) reading in mmHg, shown with an example bottom number
        under 80. Or see <Link href="/bp">the blood pressure page</Link> and enter a reading. Collective Proof does not
        give medical advice. Do not stop or change prescribed medicines without your clinician.
      </p>
      <div className="ldl-chips ldl-hub-chips">
        {values.map((value) => (
          <Link key={value} className="ldl-chip" href={`/bp/${value}`}>
            {value}/{exampleDiastolic(value)}
          </Link>
        ))}
      </div>
      <BpLegal />
    </article>
  );
}
