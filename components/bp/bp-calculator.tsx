"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";

import { BpValuePage } from "@/components/bp/bp-page";
import { MedicalDisclaimer } from "@/components/status-screens";
import { EMPTY_BP_COHORT, type BpCohort } from "@/lib/bp/cohort";
import {
  BP_MAX,
  BP_MIN,
  BP_UPDATED,
  DBP_MAX,
  DBP_MIN,
  GUIDELINE_FULL,
  GUIDELINE_URL,
  isBpDiastolic,
  isBpValue,
} from "@/lib/bp/evidence";
import { fetchBpCohort } from "@/lib/bp/fetch-cohort";
import { lookupDate, type LastBpLookup } from "@/lib/readings/lookup";

function parseMmHg(raw: string) {
  const trimmed = raw.trim();

  if (!trimmed) {
    return null;
  }

  const value = Math.round(Number(trimmed));
  return Number.isFinite(value) ? value : null;
}

export function BpCalculator({
  signedIn,
  last,
  initialCohort,
}: {
  signedIn: boolean;
  last: LastBpLookup | null;
  initialCohort: BpCohort;
}) {
  const sysId = useId();
  const diaId = useId();
  const lastReady = last && isBpValue(last.systolic) && isBpDiastolic(last.diastolic) ? last : null;
  const lastSbp = lastReady?.systolic ?? null;
  const [sysDraft, setSysDraft] = useState(lastReady ? String(lastReady.systolic) : "");
  const [diaDraft, setDiaDraft] = useState(lastReady ? String(lastReady.diastolic) : "");
  const [reading, setReading] = useState<{ systolic: number; diastolic: number } | null>(
    lastReady ? { systolic: lastReady.systolic, diastolic: lastReady.diastolic } : null,
  );
  const [error, setError] = useState(last && !lastReady ? rangeMessage(last.systolic, last.diastolic) : null);
  const [fetched, setFetched] = useState<{ value: number; cohort: BpCohort } | null>(null);

  useEffect(() => {
    if (reading == null || reading.systolic === lastSbp) {
      return;
    }

    const requested = reading.systolic;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void fetchBpCohort(requested).then((next) => {
        if (!cancelled) {
          setFetched({ value: requested, cohort: next });
        }
      });
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reading, lastSbp]);

  const cohort =
    reading == null
      ? EMPTY_BP_COHORT
      : reading.systolic === lastSbp
        ? initialCohort
        : fetched?.value === reading.systolic
          ? fetched.cohort
          : EMPTY_BP_COHORT;
  const lastDate = last ? lookupDate(last.measuredAt) : null;
  const usingLast =
    lastReady != null &&
    reading?.systolic === lastReady.systolic &&
    reading?.diastolic === lastReady.diastolic;

  function apply(systolic: number | null, diastolic: number | null, submitted: boolean) {
    if (systolic == null && diastolic == null) {
      setError(submitted ? "Enter both the top and bottom numbers." : null);
      setReading(null);
      return;
    }

    if (systolic == null || diastolic == null) {
      if (submitted) {
        setError("Enter both the top and bottom numbers.");
      }
      return;
    }

    if (!isBpValue(systolic) || !isBpDiastolic(diastolic)) {
      if (submitted) {
        setError(rangeMessage(systolic, diastolic));
      }
      return;
    }

    setError(null);
    setReading({ systolic, diastolic });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    apply(parseMmHg(sysDraft), parseMmHg(diaDraft), true);
  }

  return (
    <article className="ldl-page">
      <nav className="ldl-crumb" aria-label="Breadcrumb">
        <Link href="/learn">Learn</Link>
        <span aria-hidden="true"> › </span>
        <span>Blood pressure</span>
      </nav>
      <h1>
        {reading == null
          ? "Blood pressure: what it means and what can lower it"
          : `BP ${reading.systolic}/${reading.diastolic} mmHg: what it means and what can lower it`}
      </h1>
      <p className="ldl-kicker">
        Last updated {BP_UPDATED} · Summarizes the{" "}
        <a href={GUIDELINE_URL} rel="noopener noreferrer" target="_blank">
          {GUIDELINE_FULL}
        </a>{" "}
        and published studies
      </p>

      <form className="ldl-calc card" onSubmit={onSubmit} aria-labelledby="bp-calc-title">
        <h2 id="bp-calc-title">Your blood pressure</h2>
        {last ? (
          <p className="ldl-calc-source">
            {usingLast ? "Using" : "Your last logged reading is"} {last.systolic}/{last.diastolic} mmHg
            {lastDate ? ` from ${lastDate}` : ""}.
          </p>
        ) : (
          <p className="ldl-calc-source">
            Enter your reading to personalize the graphs and tables.
            {signedIn ? null : (
              <>
                {" "}
                <Link href="/login?next=/bp">Log in</Link> to fill this from a reading you already saved.
              </>
            )}
          </p>
        )}
        <div className="ldl-calc-row">
          <div className="bp-pair">
            <label htmlFor={sysId}>
              <span>Top (systolic)</span>
              <input
                id={sysId}
                className="field"
                inputMode="numeric"
                autoComplete="off"
                aria-label="Systolic blood pressure"
                value={sysDraft}
                onChange={(event) => {
                  const next = event.target.value;
                  setSysDraft(next);
                  apply(parseMmHg(next), parseMmHg(diaDraft), false);
                }}
              />
            </label>
            <span className="bp-slash" aria-hidden="true">
              /
            </span>
            <label htmlFor={diaId}>
              <span>Bottom (diastolic)</span>
              <input
                id={diaId}
                className="field"
                inputMode="numeric"
                autoComplete="off"
                aria-label="Diastolic blood pressure"
                value={diaDraft}
                onChange={(event) => {
                  const next = event.target.value;
                  setDiaDraft(next);
                  apply(parseMmHg(sysDraft), parseMmHg(next), false);
                }}
              />
            </label>
          </div>
          <div className="ldl-calc-actions">
            <button className="btn-primary" type="submit">
              Update page
            </button>
            {last && !usingLast ? (
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  setSysDraft(String(last.systolic));
                  setDiaDraft(String(last.diastolic));
                  apply(last.systolic, last.diastolic, true);
                }}
              >
                Use my last reading
              </button>
            ) : null}
          </div>
        </div>
        {error ? <p className="ldl-calc-error">{error}</p> : null}
        <p className="ldl-note">
          Top number {BP_MIN}–{BP_MAX} mmHg, bottom number {DBP_MIN}–{DBP_MAX} mmHg. A bottom number of 80 or higher can
          put a reading in a higher category than the top number alone.
        </p>
      </form>

      <BpValuePage
        value={reading?.systolic ?? null}
        diastolic={reading?.diastolic}
        signedIn={signedIn}
        cohort={cohort}
        variant="embed"
      />

      <p className="ldl-legal">
        This page summarizes published guidelines and studies; Collective Proof does not give medical advice. Do not
        stop or change prescribed medicines without your clinician.
      </p>
      <MedicalDisclaimer />
    </article>
  );
}

function rangeMessage(systolic: number, diastolic: number) {
  if (!isBpValue(systolic)) {
    return `A top number of ${systolic} mmHg is outside this page, which covers ${BP_MIN} to ${BP_MAX} mmHg.`;
  }

  return `A bottom number of ${diastolic} mmHg is outside this page, which covers ${DBP_MIN} to ${DBP_MAX} mmHg.`;
}
