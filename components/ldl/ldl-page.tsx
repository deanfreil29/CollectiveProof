import Link from "next/link";

import { BandScale } from "@/components/ldl/band-scale";
import {
  CalculatedGraphic,
  LipoproteinGraphic,
  LdlBellCurve,
  PlaqueGraphic,
  SnapshotGraphic,
} from "@/components/ldl/ldl-graphics";
import { RecommendedChallenge } from "@/components/learn/recommended-challenge";
import { MedicalDisclaimer } from "@/components/status-screens";
import { GUIDELINE_SUPPLEMENT_NOTE } from "@/lib/evidence/effects";
import { CTT_EVENTS_FULL, CTT_EVENTS_SHORT, LDL_SOURCE_ADDITIONS } from "@/lib/ldl/ctt-copy";
import { isLinkableChallenge } from "@/lib/missions/live";
import { challengeName } from "@/lib/missions/names";
import {
  CDC_FH_URL,
  CTT_URL,
  GOAL_WHO,
  GOALS,
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  LDL_CHALLENGES,
  LDL_MMOL_DIVISOR,
  LDL_GENERIC_MEANING,
  LDL_GENERIC_QUESTIONS,
  LDL_UPDATED,
  LIFESTYLE_ROWS,
  MEDICINE_ROWS,
  MEMBERS_NEEDED,
  NCHS_URL,
  SCALE_BANDS,
  SCALE_TICKS,
  bandCopy,
  challengesFor,
  displayedPercentile,
  goalRows,
  hubForValue,
  LDL_SOURCES,
  lifestyleSummary,
  longerMatters,
  mmolText,
  nearbyValues,
  scalePosition,
  type LdlHub,
} from "@/lib/ldl/evidence";
import type { LdlCohort } from "@/lib/ldl/cohort";

function GuidelineLink({ children, first = false }: { children?: string; first?: boolean }) {
  return (
    <a href={GUIDELINE_URL} rel="noopener noreferrer" target="_blank">
      {children ?? (first ? GUIDELINE_FULL : GUIDELINE_SHORT)}
    </a>
  );
}

export function LdlValuePage({
  value,
  signedIn,
  cohort,
  variant = "page",
}: {
  value: number | null;
  signedIn: boolean;
  cohort: LdlCohort;
  variant?: "page" | "embed";
}) {
  if (value == null) {
    return <LdlValueBody value={null} hub={null} mmol="" signedIn={signedIn} cohort={cohort} variant={variant} />;
  }

  const hub = hubForValue(value);

  if (!hub) {
    return null;
  }

  return (
    <LdlValueBody
      value={value}
      hub={hub}
      mmol={mmolText(value)}
      signedIn={signedIn}
      cohort={cohort}
      variant={variant}
    />
  );
}

function ldlSources() {
  const seen = new Set<string>();
  return [...LDL_SOURCES, ...LDL_SOURCE_ADDITIONS].filter((source) => {
    if (seen.has(source.url)) {
      return false;
    }
    seen.add(source.url);
    return true;
  });
}

function LdlValueBody({
  value,
  hub,
  mmol,
  signedIn,
  cohort,
  variant,
}: {
  value: number | null;
  hub: LdlHub | null;
  mmol: string;
  signedIn: boolean;
  cohort: LdlCohort;
  variant: "page" | "embed";
}) {
  const percentile = value != null ? displayedPercentile(value) : null;
  const copy = value != null ? bandCopy(value) : null;
  const goals =
    value != null
      ? goalRows(value)
      : GOALS.map((goal) => ({ goal, who: GOAL_WHO[goal], result: "—" }));
  const lifestyle = value != null ? lifestyleSummary(value) : null;
  const longer = value != null ? longerMatters(value) : null;
  const fhUp = value != null && value >= 190;
  const logHref = signedIn ? "/missions/log" : "/signup?next=/missions/log";
  const challenges = (value != null ? challengesFor(value) : LDL_CHALLENGES).filter((challenge) =>
    isLinkableChallenge(challenge.slug),
  );
  const recommended = value != null ? challenges[0] ?? null : null;
  const nearby = value != null ? nearbyValues(value) : [];
  const compare = (
    <section className="ldl-compare" aria-labelledby="ldl-compare-title">
      <LdlBellCurve value={value ?? undefined} percentile={percentile ?? undefined} />
      <div>
        <h2 id="ldl-compare-title">Compared with other US adults</h2>
        <p className="ldl-compare-lead">
          {percentile != null
            ? `This LDL is higher than about ${percentile}% of US adults`
            : "US adult LDL is spread around 108 mg/dL. Enter your number to see where you sit."}
        </p>
        <p className="ldl-note">
          Estimated from the CDC&apos;s{" "}
          <a href={NCHS_URL} rel="noopener noreferrer" target="_blank">
            NHANES 2015–2018
          </a>{" "}
          survey of adults 20 and older, which includes people already taking cholesterol medicine.
        </p>
      </div>
    </section>
  );

  const fh = <LdlFhBox lead={copy?.fhLead ?? null} />;
  const embed = variant === "embed";
  const Wrapper = embed ? "div" : "article";

  return (
    <Wrapper className={embed ? "ldl-embed" : "ldl-page"}>
      {embed || !hub || value == null ? null : (
        <>
          <nav className="ldl-crumb" aria-label="Breadcrumb">
            <Link href="/learn">Learn</Link>
            <span aria-hidden="true"> › </span>
            <span>LDL values</span>
            <span aria-hidden="true"> › </span>
            <span className="ldl-crumb-tail">
              <Link href={`/ldl/${hub.slug}`}>{hub.crumb}</Link>
              <span aria-hidden="true"> › </span>
              <span>{value}</span>
            </span>
          </nav>
          <h1>LDL {value} mg/dL: what it means and what can lower it</h1>
          <p className="ldl-kicker">
            Last updated {LDL_UPDATED} · Summarizes the <GuidelineLink first /> and published studies
          </p>
        </>
      )}

      <div className="ldl-hero card">
        {value != null && hub ? (
          <div className="ldl-hero-top">
            <p className="ldl-hero-value">
              <strong>{value}</strong>
              <span> mg/dL</span>
            </p>
            <div className="ldl-hero-side">
              <p className="ldl-hero-mmol">{mmol} mmol/L</p>
              <p className={`ldl-pill ldl-pill-${hub.bandId}`}>
                {hub.name} ({hub.range})
              </p>
            </div>
          </div>
        ) : null}
        <LdlScale value={value ?? undefined} bandId={hub?.bandId} />
        {compare}
        {fhUp ? <p className="ldl-clinician">See a clinician and ask about familial hypercholesterolemia</p> : null}
        {recommended ? (
          <RecommendedChallenge slug={recommended.slug} name={recommended.name} trials={recommended.trials} />
        ) : null}
        <section aria-labelledby="ldl-means-title">
          <h2 id="ldl-means-title">
            {value != null ? `What an LDL of ${value} mg/dL means` : "What LDL means"}
          </h2>
          <p>
            <MeaningText text={copy?.meaning ?? LDL_GENERIC_MEANING} />
          </p>
        </section>
        <section aria-labelledby="ldl-goals-title">
          <h2 id="ldl-goals-title">What should your LDL be?</h2>
          <div className="ldl-table-wrap">
            <table className="ldl-table">
              <thead>
                <tr>
                  <th scope="col">LDL goal (mg/dL)</th>
                  <th scope="col">Who it&apos;s for (2026 ACC/AHA guideline)</th>
                  <th scope="col">% decrease in {CTT_EVENTS_SHORT} if goal achieved*</th>
                </tr>
              </thead>
              <tbody>
                {goals.map((row) => (
                  <tr key={row.goal}>
                    <th scope="row">Under {row.goal}</th>
                    <td>{row.who}</td>
                    <td className="ldl-emph">{row.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ldl-footnote">
            {value != null ? `*Starting from ${value}. ` : "*"}
            Relative reduction in {CTT_EVENTS_FULL} over about 5 years, per the{" "}
            <a href={CTT_URL} rel="noopener noreferrer" target="_blank">
              Cholesterol Treatment Trialists&apos; (CTT) Collaboration, Lancet 2010;376:1670–81
            </a>
            , which found about 22% fewer major vascular events per 1 mmol/L ({LDL_MMOL_DIVISOR} mg/dL) lower LDL across 26 statin
            trials. This table only applies that finding up to 2 mmol/L (about {Math.round(LDL_MMOL_DIVISOR * 2)} mg/dL).
            Larger drops are not given a percent here. The benefit for one person depends on their overall risk.
          </p>
        </section>
      </div>

      {fh}

      <section className="ldl-block card" aria-labelledby="ldl-lifestyle-title">
        <h2 id="ldl-lifestyle-title">
          {value != null
            ? `How much could your LDL of ${value} mg/dL drop with lifestyle changes?`
            : "How much could LDL drop with lifestyle changes?"}
        </h2>
        <p className="ldl-lede">
          Averages from controlled trials. Individual results vary, and stacked changes add up to less than the sum.
        </p>
        <div className="ldl-table-wrap">
          <table className="ldl-table">
            <thead>
              <tr>
                <th scope="col">Change</th>
                <th scope="col">Average LDL drop in trials</th>
                <th scope="col">Possible expected new LDL with lifestyle change (mg/dL)</th>
              </tr>
            </thead>
            <tbody>
              {LIFESTYLE_ROWS.map((row, index) => (
                <tr key={row.change}>
                  <th scope="row">{row.change}</th>
                  <td>{row.trialDrop}</td>
                  {value != null ? (
                    <td>{row.expected(value)}</td>
                  ) : index === 0 ? (
                    <NeedNumberCell rows={LIFESTYLE_ROWS.length} href="#ldl-calc-title" noun="LDL" />
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="ldl-note">{GUIDELINE_SUPPLEMENT_NOTE}</p>
        {lifestyle ? (
          <p className="ldl-summary">
            <strong>{lifestyle.text}</strong>
          </p>
        ) : (
          <p className="ldl-summary">
            <a href="#ldl-calc-title">Enter your LDL above</a> to see possible expected new numbers for each change.
          </p>
        )}
      </section>

      <section className="ldl-block card" aria-labelledby="ldl-meds-title">
        <h2 id="ldl-meds-title">Medicines, in perspective</h2>
        <p className="ldl-lede">
          Typical reductions as defined in the <GuidelineLink /> and drug trials. Any medicine decision belongs with
          your clinician.
        </p>
        <div className="ldl-table-wrap">
          <table className="ldl-table">
            <thead>
              <tr>
                <th scope="col">Option</th>
                <th scope="col">Typical LDL drop</th>
                <th scope="col">Possible expected new LDL with medicine (mg/dL)</th>
              </tr>
            </thead>
            <tbody>
              {MEDICINE_ROWS.map((row, index) => (
                <tr key={row.option}>
                  <th scope="row">{row.option}</th>
                  <td>{row.trialDrop}</td>
                  {value != null ? (
                    <td>{row.expected(value)}</td>
                  ) : index === 0 ? (
                    <NeedNumberCell rows={MEDICINE_ROWS.length} href="#ldl-calc-title" noun="LDL" />
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {value == null ? (
          <p className="ldl-summary">
            <a href="#ldl-calc-title">Enter your LDL above</a> to see possible expected new numbers for each option.
          </p>
        ) : null}
        <p className="ldl-note">
          Percentages are average reductions compared with placebo in the named trials. The inclisiran, evolocumab and
          alirocumab trials enrolled people already taking a statin; the bempedoic acid trial enrolled people who could
          not take statins.
        </p>
      </section>

      <section className="ldl-block" aria-labelledby="ldl-limits-title">
        <h2 id="ldl-limits-title">What one number cannot tell you</h2>
        <div className="ldl-limits">
          <article className="ldl-limit card">
            <SnapshotGraphic />
            <h3>It is a snapshot</h3>
            <p>Two tests weeks apart can differ by 10% or more with no real change.</p>
          </article>
          <article className="ldl-limit card">
            <CalculatedGraphic />
            <h3>It may be calculated</h3>
            <p>Many labs estimate LDL; the older Friedewald method runs low when triglycerides are high.</p>
          </article>
          <article className="ldl-limit card">
            <LipoproteinGraphic />
            <h3>It misses some risk</h3>
            <p>The guideline recommends checking lipoprotein(a) at least once in adulthood.</p>
          </article>
          <article className="ldl-limit card">
            <PlaqueGraphic />
            <h3>It cannot show plaque</h3>
            <p>Only imaging, such as a coronary calcium scan, shows plaque.</p>
          </article>
        </div>
      </section>

      <section className="ldl-green" aria-labelledby="ldl-longer-title">
        <h2 id="ldl-longer-title">Why lower, for longer, matters</h2>
        <p>
          In the{" "}
          <a href={CTT_URL} rel="noopener noreferrer" target="_blank">
            Cholesterol Treatment Trialists&apos; analysis
          </a>{" "}
          of statin trials, each {LDL_MMOL_DIVISOR} mg/dL lower LDL cut {CTT_EVENTS_FULL} by about 22%.
          {longer?.personal ?? ""}
        </p>
      </section>

      <section className="ldl-members card" aria-labelledby="ldl-members-title">
        <h2 id="ldl-members-title">
          {value != null ? `What members starting near ${value} tried` : "What members tried"}
        </h2>
        {cohort.ready ? (
          <div className="ldl-member-stats">
            {cohort.medianChange !== null ? (
              <p>
                Median change: {cohort.medianChange > 0 ? "+" : cohort.medianChange < 0 ? "−" : ""}
                {Math.abs(cohort.medianChange)} mg/dL
              </p>
            ) : null}
            {cohort.reached130 !== null ? <p>Reached under 130: {cohort.reached130}%</p> : null}
            {cohort.reached100 !== null ? <p>Reached under 100: {cohort.reached100}%</p> : null}
            {cohort.reached70 !== null ? <p>Reached under 70: {cohort.reached70}%</p> : null}
            {cohort.challenges.length > 0 ? (
              <p>Challenges they ran: {cohort.challenges.map((item) => item.name).join(", ")}</p>
            ) : null}
          </div>
        ) : (
          <p>
            Not enough members here yet: {cohort.count} of {MEMBERS_NEEDED} results needed. Log your LDL to help build
            this page.
          </p>
        )}
        <Link className="btn-primary" href={logHref}>
          Log your LDL
        </Link>
      </section>

      <section className="ldl-block" aria-labelledby="ldl-challenges-title">
        <h2 id="ldl-challenges-title">Challenges for this gap</h2>
        {fhUp ? (
          <p className="ldl-lede">See a clinician and ask about familial hypercholesterolemia</p>
        ) : null}
        <div className="ldl-challenges">
          {challenges.map((challenge) => (
            <Link key={challenge.slug} className="ldl-challenge card" href={`/missions/${challenge.slug}`}>
              <strong>{challengeName(challenge.name, challenge.slug)}</strong>
              <span>Trials: {challenge.trials}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="ldl-block" aria-labelledby="ldl-questions-title">
        <h2 id="ldl-questions-title">Questions to bring to your visit</h2>
        <ol className="ldl-questions">
          {(copy?.questions ?? LDL_GENERIC_QUESTIONS).map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
      </section>

      {hub ? (
        <section className="ldl-block" aria-labelledby="ldl-nearby-title">
          <h2 id="ldl-nearby-title">Nearby values</h2>
          <div className="ldl-chips">
            {nearby.map((item) => (
              <Link key={item} className="ldl-chip" href={`/ldl/${item}`}>
                LDL {item}
              </Link>
            ))}
            <Link className="ldl-chip" href={`/ldl/${hub.slug}`}>
              All {hub.slug} values
            </Link>
          </div>
        </section>
      ) : null}

      <section className="ldl-block" aria-labelledby="ldl-sources-title">
        <h2 id="ldl-sources-title">Sources</h2>
        <ul className="source-list">
          {ldlSources().map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noopener noreferrer" target="_blank">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {embed ? null : (
        <>
          <p className="ldl-legal">
            This page summarizes published guidelines and studies; Collective Proof does not give medical advice. Do
            not stop or change prescribed medicines without your clinician.
          </p>
          <MedicalDisclaimer />
        </>
      )}
    </Wrapper>
  );
}

function NeedNumberCell({ rows, href, noun }: { rows: number; href: string; noun: string }) {
  return (
    <td rowSpan={rows} className="ldl-need-value">
      <a href={href}>Enter your {noun} above</a> to see possible new numbers.
    </td>
  );
}

function MeaningText({ text }: { text: string }) {
  const parts = text.split(GUIDELINE_SHORT);

  if (parts.length === 1) {
    return text;
  }

  return (
    <>
      {parts.map((part, index) => (
        <span key={`${part}-${index}`}>{index > 0 ? <GuidelineLink /> : null}{part}</span>
      ))}
    </>
  );
}

function LdlFhBox({ lead }: { lead: string | null }) {
  return (
    <section className="ldl-fh" aria-labelledby="ldl-fh-title">
      <h2 id="ldl-fh-title">Could it be inherited? Familial hypercholesterolemia (FH)</h2>
      {lead ? (
        <p>
          <MeaningText text={lead} />
        </p>
      ) : null}
      <p>
        FH is an inherited condition that keeps LDL high from birth. It affects roughly 1 in 250 to 1 in 300 people, and
        according to the{" "}
        <a href={CDC_FH_URL} rel="noopener noreferrer" target="_blank">
          CDC
        </a>{" "}
        most people who have it have not been diagnosed.
      </p>
      <p>
        <strong>Ask your clinician about FH if any of these apply:</strong>
      </p>
      <ul>
        <li>Your LDL has been 190 mg/dL or higher</li>
        <li>A parent, brother, sister or child has very high LDL or has been diagnosed with FH</li>
        <li>A close relative had a heart attack or stroke at a young age (before 55 in men, before 65 in women)</li>
      </ul>
      <p>
        The <GuidelineLink /> recommends genetic testing for adults with LDL over 190 when no other cause is found, and
        the CDC ranks testing the relatives of people with FH among its highest-priority genetic screening steps.
      </p>
    </section>
  );
}

const LDL_SCALE_BANDS = SCALE_BANDS.map((band) => ({ ...band, id: band.bandId, tone: band.bandId }));

function LdlScale({ value, bandId }: { value?: number; bandId?: string }) {
  return (
    <BandScale value={value} currentId={bandId} bands={LDL_SCALE_BANDS} ticks={SCALE_TICKS} position={scalePosition} />
  );
}

export function LdlHubPage({ hub }: { hub: LdlHub }) {
  const values = Array.from({ length: hub.max - hub.min + 1 }, (_, index) => hub.min + index);

  return (
    <article className="ldl-page">
      <nav className="ldl-crumb" aria-label="Breadcrumb">
        <Link href="/learn">Learn</Link>
        <span aria-hidden="true"> › </span>
        <span>LDL values</span>
        <span aria-hidden="true"> › </span>
        <span>{hub.crumb}</span>
      </nav>
      <h1>{hub.hubTitle}</h1>
      <p className="ldl-kicker">
        Last updated {LDL_UPDATED} · Summarizes the <GuidelineLink first /> and published studies
      </p>
      <p>{hub.hubKicker}</p>
      <p>
        Each page is a look-up for one whole-number LDL in mg/dL. Or see{" "}
        <Link href="/ldl">the LDL page</Link> and enter a number. Collective Proof does not give medical advice. Do not
        stop or change prescribed medicines without your clinician.
      </p>
      <div className="ldl-chips ldl-hub-chips">
        {values.map((value) => (
          <Link key={value} className="ldl-chip" href={`/ldl/${value}`}>
            {value}
          </Link>
        ))}
      </div>
      <p className="ldl-legal">
        This page summarizes published guidelines and studies; Collective Proof does not give medical advice. Do not
        stop or change prescribed medicines without your clinician.
      </p>
      <MedicalDisclaimer />
    </article>
  );
}
