"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";

import { MarkerValuePage, markerKicker } from "@/components/markers/marker-page";
import { MedicalDisclaimer } from "@/components/status-screens";
import { isMarkerValue, markerSpec, toPageValue, type MarkerId } from "@/lib/markers";
import { lookupDate, type LastLipidLookup } from "@/lib/readings/lookup";

function parseWhole(raw: string) {
  const trimmed = raw.trim();

  if (!trimmed) {
    return null;
  }

  const value = Math.round(Number(trimmed));
  return Number.isFinite(value) ? value : null;
}

export function MarkerCalculator({
  specId,
  signedIn,
  last,
}: {
  specId: MarkerId;
  signedIn: boolean;
  last: LastLipidLookup | null;
}) {
  const spec = markerSpec(specId);
  const inputId = useId();
  const unitId = useId();
  const lastReady = last && isMarkerValue(spec, last.value, spec.defaultUnit) ? last : null;
  const [unit, setUnit] = useState(spec.defaultUnit);
  const [draft, setDraft] = useState(lastReady ? String(lastReady.value) : "");
  const [entered, setEntered] = useState<number | null>(lastReady ? lastReady.value : null);
  const [error, setError] = useState(last && !lastReady ? "That saved reading is outside this page." : null);
  const usingLast = lastReady != null && entered === lastReady.value && unit === spec.defaultUnit;
  const pageValue = entered != null ? toPageValue(spec, entered, usingLast ? spec.defaultUnit : unit) : null;
  const lastDate = last ? lookupDate(last.measuredAt) : null;
  const activeUnit = spec.units.find((item) => item.id === unit) ?? spec.units[0];
  const calcId = `${spec.id}-calc-title`;

  function apply(next: number | null, nextUnit: string, submitted: boolean) {
    if (next == null) {
      setError(submitted ? `Enter a whole-number ${spec.noun}.` : null);
      setEntered(null);
      return;
    }

    if (!isMarkerValue(spec, next, nextUnit)) {
      if (submitted) {
        const range = spec.units.find((item) => item.id === nextUnit);
        setError(
          range
            ? `${next} is outside this page, which covers ${range.min} to ${range.max} ${range.label}.`
            : "That number is outside this page.",
        );
      }
      return;
    }

    setError(null);
    setEntered(next);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    apply(parseWhole(draft), unit, true);
  }

  return (
    <article className="ldl-page">
      <nav className="ldl-crumb" aria-label="Breadcrumb">
        <Link href="/learn">Learn</Link>
        <span aria-hidden="true"> › </span>
        <span>{spec.shortName}</span>
      </nav>
      <h1>
        {pageValue == null
          ? spec.titleGeneric
          : `${spec.shortName} ${pageValue} ${spec.id === "lpa" ? "nmol/L" : activeUnit.label}: ${spec.titleVerb}`}
      </h1>
      <p className="ldl-kicker">{markerKicker()}</p>

      <form className="ldl-calc card" onSubmit={onSubmit} aria-labelledby={calcId}>
        <h2 id={calcId}>Your {spec.shortName}</h2>
        {last ? (
          <p className="ldl-calc-source">
            {usingLast ? "Using" : "Your last logged reading is"} {last.value} {spec.units[0]?.label}
            {lastDate ? ` from ${lastDate}` : ""}.
          </p>
        ) : (
          <p className="ldl-calc-source">
            Enter your number to personalize the graphs and tables.
            {signedIn || !spec.logMetric ? null : (
              <>
                {" "}
                <Link href={`/login?next=${spec.path}`}>Log in</Link> to fill this from a reading you already saved.
              </>
            )}
          </p>
        )}
        <div className="ldl-calc-row">
          <label htmlFor={inputId}>
            {spec.shortName}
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
                  apply(parseWhole(nextDraft), unit, false);
                }}
              />
              {spec.units.length > 1 ? (
                <select
                  id={unitId}
                  className="field"
                  aria-label={`${spec.shortName} unit`}
                  value={unit}
                  onChange={(event) => {
                    const nextUnit = event.target.value;
                    setUnit(nextUnit);
                    apply(parseWhole(draft), nextUnit, false);
                  }}
                >
                  {spec.units.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              ) : (
                <span>{activeUnit.label}</span>
              )}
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
                  setUnit(spec.defaultUnit);
                  setDraft(String(last.value));
                  apply(last.value, spec.defaultUnit, true);
                }}
              >
                Use my last reading
              </button>
            ) : null}
          </div>
        </div>
        {error ? <p className="ldl-calc-error">{error}</p> : null}
        <p className="ldl-note">{spec.conversionNote}</p>
      </form>

      <MarkerValuePage spec={spec} value={pageValue} signedIn={signedIn} />

      <p className="ldl-legal">
        This page summarizes published guidelines and studies; Collective Proof does not give medical advice. Do not
        stop or change prescribed medicines without your clinician.
      </p>
      <MedicalDisclaimer />
    </article>
  );
}
