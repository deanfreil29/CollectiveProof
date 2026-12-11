"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";

import { LdlValuePage } from "@/components/ldl/ldl-page";
import { MedicalDisclaimer } from "@/components/status-screens";
import { EMPTY_LDL_COHORT, type LdlCohort } from "@/lib/ldl/cohort";
import {
  GUIDELINE_FULL,
  GUIDELINE_URL,
  LDL_MAX,
  LDL_MIN,
  LDL_MMOL_DIVISOR,
  LDL_UPDATED,
  isLdlValue,
} from "@/lib/ldl/evidence";
import { fetchLdlCohort } from "@/lib/ldl/fetch-cohort";
import { lookupDate, type LastLdlLookup } from "@/lib/readings/lookup";

function parseLdl(raw: string) {
  const trimmed = raw.trim();

  if (!trimmed) {
    return null;
  }

  const value = Math.round(Number(trimmed));
  return Number.isFinite(value) ? value : null;
}

export function LdlCalculator({
  signedIn,
  last,
  initialCohort,
}: {
  signedIn: boolean;
  last: LastLdlLookup | null;
  initialCohort: LdlCohort;
}) {
  const inputId = useId();
  const lastValue = last && isLdlValue(last.value) ? last.value : null;
  const [draft, setDraft] = useState(lastValue ? String(lastValue) : "");
  const [value, setValue] = useState<number | null>(lastValue);
  const [error, setError] = useState(last && !lastValue ? rangeMessage(last.value) : null);
  const [fetched, setFetched] = useState<{ value: number; cohort: LdlCohort } | null>(null);

  useEffect(() => {
    if (value == null || value === lastValue) {
      return;
    }

    const requested = value;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void fetchLdlCohort(requested).then((next) => {
        if (!cancelled) {
          setFetched({ value: requested, cohort: next });
        }
      });
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, lastValue]);

  const cohort =
    value == null
      ? EMPTY_LDL_COHORT
      : value === lastValue
        ? initialCohort
        : fetched?.value === value
          ? fetched.cohort
          : EMPTY_LDL_COHORT;
  const usingLast = lastValue != null && value === lastValue;
  const lastDate = last ? lookupDate(last.measuredAt) : null;

  function apply(next: number | null, submitted: boolean) {
    if (next == null) {
      setError(submitted ? "Enter a whole-number LDL." : null);
      setValue(null);
      return;
    }

    if (!isLdlValue(next)) {
      if (submitted) {
        setError(rangeMessage(next));
      }
      return;
    }

    setError(null);
    setValue(next);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    apply(parseLdl(draft), true);
  }

  return (
    <article className="ldl-page">
      <nav className="ldl-crumb" aria-label="Breadcrumb">
        <Link href="/learn">Learn</Link>
        <span aria-hidden="true"> › </span>
        <span>LDL</span>
      </nav>
      <h1>
        {value == null ? "LDL: what it means and what can lower it" : `LDL ${value} mg/dL: what it means and what can lower it`}
      </h1>
      <p className="ldl-kicker">
        Last updated {LDL_UPDATED} · Summarizes the{" "}
        <a href={GUIDELINE_URL} rel="noopener noreferrer" target="_blank">
          {GUIDELINE_FULL}
        </a>{" "}
        and published studies
      </p>

      <form className="ldl-calc card" onSubmit={onSubmit} aria-labelledby="ldl-calc-title">
        <h2 id="ldl-calc-title">Your LDL</h2>
        {last ? (
          <p className="ldl-calc-source">
            {usingLast ? "Using" : "Your last logged LDL is"} {last.value} mg/dL
            {lastDate ? ` from ${lastDate}` : ""}.
          </p>
        ) : (
          <p className="ldl-calc-source">
            Enter your number to personalize the graphs and tables.
            {signedIn ? null : (
              <>
                {" "}
                <Link href="/login?next=/ldl">Log in</Link> to fill this from a reading you already saved.
              </>
            )}
          </p>
        )}
        <div className="ldl-calc-row">
          <label htmlFor={inputId}>
            LDL
            <span className="ldl-calc-field">
              <input
                id={inputId}
                className="field"
                inputMode="numeric"
                autoComplete="off"
                value={draft}
                onChange={(event) => {
                  const nextDraft = event.target.value;
                  setDraft(nextDraft);
                  apply(parseLdl(nextDraft), false);
                }}
              />
              <span>mg/dL</span>
            </span>
          </label>
          <div className="ldl-calc-actions">
            <button className="btn-primary" type="submit">
              Update page
            </button>
            {last && !usingLast ? (
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  setDraft(String(last.value));
                  apply(last.value, true);
                }}
              >
                Use my last reading
              </button>
            ) : null}
          </div>
        </div>
        {error ? <p className="ldl-calc-error">{error}</p> : null}
        <p className="ldl-note">
          Whole-number LDL from {LDL_MIN} to {LDL_MAX} mg/dL. If your lab used mmol/L, multiply by {LDL_MMOL_DIVISOR}.
        </p>
      </form>

      <LdlValuePage value={value} signedIn={signedIn} cohort={cohort} variant="embed" />

      <p className="ldl-legal">
        This page summarizes published guidelines and studies; Collective Proof does not give medical advice. Do not
        stop or change prescribed medicines without your clinician.
      </p>
      <MedicalDisclaimer />
    </article>
  );
}

function rangeMessage(value: number) {
  return `${value} mg/dL is outside this page, which covers LDL from ${LDL_MIN} to ${LDL_MAX} mg/dL.`;
}
