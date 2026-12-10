"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function DirectReviewForm({
  itemId,
  missionId,
  target,
  unitPreference,
}: {
  itemId?: string;
  missionId?: string;
  target: string;
  unitPreference: "mg_dl" | "mmol_l";
}) {
  const router = useRouter();
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");
  const [medicationChanged, setMedicationChanged] = useState<boolean | null>(null);
  const [none, setNone] = useState(true);
  const [other, setOther] = useState("");
  const [otherStopped, setOtherStopped] = useState(false);
  const [withNumbers, setWithNumbers] = useState(false);
  const [share, setShare] = useState(false);
  const [unit, setUnit] = useState(unitPreference);
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const [beforeSys, setBeforeSys] = useState("");
  const [beforeDia, setBeforeDia] = useState("");
  const [afterSys, setAfterSys] = useState("");
  const [afterDia, setAfterDia] = useState("");
  const [beforeDate, setBeforeDate] = useState("");
  const [afterDate, setAfterDate] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [flags, setFlags] = useState<string[]>([]);
  const pressure = target === "blood_pressure";

  async function submit(event: FormEvent) {
    event.preventDefault();
    const effects = none || !other.trim()
      ? [{ effect: "None", stopped: false }]
      : [{ effect: other.trim(), stopped: otherStopped }];
    const points = withNumbers ? buildPoints() : [];

    if (withNumbers && points.length === 0) {
      setMessage(pressure ? "Enter both blood pressure numbers before and after." : "Enter the before and after numbers.");
      return;
    }

    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId,
          missionId,
          stars,
          review,
          medicationChanged,
          effects,
          share,
          points,
          confirmUnusual: confirm,
        }),
      });
      const body = (await response.json()) as {
        ok?: boolean;
        code?: string;
        message?: string;
        redFlags?: string[];
        held?: boolean;
        holdFailed?: boolean;
      };

      if (body.code === "needs_confirmation") {
        setConfirm(true);
        setMessage(body.message || "Are you sure?");
        return;
      }

      if (!response.ok || !body.ok) {
        setFlags([]);
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setFlags(body.redFlags ?? []);

      if (body.held) {
        router.push(`${window.location.pathname}?held=1`);
        return;
      }

      if (body.holdFailed) {
        router.push(`${window.location.pathname}?held=0`);
        return;
      }

      setMessage("Saved.");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  function buildPoints() {
    if (!beforeDate || !afterDate) {
      return [];
    }

    if (pressure) {
      if (!beforeSys || !beforeDia || !afterSys || !afterDia) {
        return [];
      }

      return [
        point("systolic", "start", beforeSys, "mmhg", beforeDate),
        point("diastolic", "start", beforeDia, "mmhg", beforeDate),
        point("systolic", "end", afterSys, "mmhg", afterDate),
        point("diastolic", "end", afterDia, "mmhg", afterDate),
      ];
    }

    if (!before || !after) {
      return [];
    }

    return [
      point(target, "start", before, unit, beforeDate),
      point(target, "end", after, unit, afterDate),
    ];
  }

  return (
    <form id="write-review" className="card stack review-form" onSubmit={submit}>
      <h2>Write a review</h2>
      {missionId ? (
        <p className="stat-note">
          You can review this challenge from past experience, even if you did not complete it through Collective Proof.
        </p>
      ) : null}
      <div>
        <p className="stat-label" id="direct-review-grade">
          Community grade
        </p>
        <div className="review-grade" role="group" aria-labelledby="direct-review-grade">
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} type="button" className="pill" aria-pressed={stars === value} onClick={() => setStars(value)}>
              {value}
            </button>
          ))}
        </div>
      </div>
      <label>
        Review, optional
        <textarea className="field" value={review} onChange={(event) => setReview(event.target.value)} maxLength={2000} />
      </label>
      <fieldset className="stack">
        <legend>Side effects</legend>
        <button type="button" className="choice" aria-pressed={none} onClick={() => setNone(true)}>
          None
        </button>
        <label>
          Other
          <input
            className="field"
            value={other}
            onChange={(event) => {
              setOther(event.target.value);
              setNone(event.target.value.trim().length === 0);
            }}
          />
        </label>
        {other.trim() ? (
          <button type="button" className="choice" aria-pressed={otherStopped} onClick={() => setOtherStopped((value) => !value)}>
            Did this make you stop?
          </button>
        ) : null}
      </fieldset>
      <div>
        <p className="stat-label">Did you start or change any blood pressure or cholesterol medication?</p>
        <p className="stat-note">A yes keeps this result out of community outcome totals.</p>
        <div className="pill-row" role="group" aria-label="Medication change">
          <button type="button" className="pill" aria-pressed={medicationChanged === false} onClick={() => setMedicationChanged(false)}>
            No
          </button>
          <button type="button" className="pill" aria-pressed={medicationChanged === true} onClick={() => setMedicationChanged(true)}>
            Yes
          </button>
        </div>
      </div>
      {!missionId ? (
        <button type="button" className="choice" aria-pressed={withNumbers} onClick={() => setWithNumbers((value) => !value)}>
          Add before-and-after numbers
        </button>
      ) : null}
      {withNumbers && !missionId ? (
        <div className="stack">
          {pressure ? (
            <>
              <p className="stat-label">First reading, mmHg</p>
              <div className="split-fields">
                <label>
                  Top
                  <input className="field" inputMode="decimal" value={beforeSys} onChange={(event) => setBeforeSys(event.target.value)} required />
                </label>
                <label>
                  Bottom
                  <input className="field" inputMode="decimal" value={beforeDia} onChange={(event) => setBeforeDia(event.target.value)} required />
                </label>
              </div>
              <label>
                Date of the first reading
                <input className="field" type="date" value={beforeDate} max={today()} onChange={(event) => setBeforeDate(event.target.value)} required />
              </label>
              <p className="stat-label">Follow-up, mmHg</p>
              <div className="split-fields">
                <label>
                  Top
                  <input className="field" inputMode="decimal" value={afterSys} onChange={(event) => setAfterSys(event.target.value)} required />
                </label>
                <label>
                  Bottom
                  <input className="field" inputMode="decimal" value={afterDia} onChange={(event) => setAfterDia(event.target.value)} required />
                </label>
              </div>
              <label>
                Date of the follow-up
                <input className="field" type="date" value={afterDate} max={today()} onChange={(event) => setAfterDate(event.target.value)} required />
              </label>
            </>
          ) : (
            <>
              <label>
                Unit
                <select className="field" value={unit} onChange={(event) => setUnit(event.target.value === "mmol_l" ? "mmol_l" : "mg_dl")}>
                  <option value="mg_dl">mg/dL</option>
                  <option value="mmol_l">mmol/L</option>
                </select>
              </label>
              <label>
                Before
                <input className="field" inputMode="decimal" value={before} onChange={(event) => setBefore(event.target.value)} required />
              </label>
              <label>
                Date of the first test
                <input className="field" type="date" value={beforeDate} max={today()} onChange={(event) => setBeforeDate(event.target.value)} required />
              </label>
              <label>
                After
                <input className="field" inputMode="decimal" value={after} onChange={(event) => setAfter(event.target.value)} required />
              </label>
              <label>
                Date of the follow-up
                <input className="field" type="date" value={afterDate} max={today()} onChange={(event) => setAfterDate(event.target.value)} required />
              </label>
            </>
          )}
          <button type="button" className="choice" aria-pressed={share} onClick={() => setShare((value) => !value)}>
            Allow Collective Proof to use my numbers anonymously in pooled results
          </button>
          <p className="stat-note">Only pooled averages are ever public. This starts off.</p>
        </div>
      ) : null}
      {flags.map((flag) => (
        <p key={flag} className="alert-flag">
          {flag}
        </p>
      ))}
      {message ? <p className={message === "Saved." ? "stat-note" : "form-error"}>{message}</p> : null}
      <button className="btn-primary" type="submit" disabled={pending || stars < 1 || medicationChanged === null}>
        {pending ? "Saving…" : confirm ? "Yes, save this review" : "Post review"}
      </button>
    </form>
  );
}

function point(metric: string, phase: "start" | "end", value: string, unit: string, date: string) {
  return {
    metric,
    phase,
    value: Number(value),
    unit,
    measured_at: measuredAt(date),
  };
}

function measuredAt(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const noon = new Date(year, month - 1, day, 12, 0, 0, 0);
  const now = new Date();

  if (noon > now) {
    return now.toISOString();
  }

  return noon.toISOString();
}

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}
