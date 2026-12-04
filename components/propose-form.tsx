"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { StartMission } from "@/components/mission-controls";
import { ideaSources, sourceLabel } from "@/lib/experiments/types";
import { targetLabel } from "@/lib/missions/types";

type Match = { name: string; slug: string; status: string };

type Result = {
  lane: string;
  slug?: string;
  missionId?: string;
  reason?: string;
  editing?: boolean;
};

type ConditionChoice = "blood_pressure" | "cholesterol" | "both";

export function ProposeForm({
  id,
  name,
  what,
  amount,
  days,
  target,
  source,
  condition,
  reasoning = "",
  citations = "",
  editable,
}: {
  id?: string;
  name: string;
  what: string;
  amount: string;
  days: number;
  target: string;
  source: string;
  condition: ConditionChoice;
  reasoning?: string;
  citations?: string;
  editable: boolean;
}) {
  const [values, setValues] = useState({
    name,
    what,
    amount,
    length: String(days || ""),
    unit: "days",
    target: target || (condition === "cholesterol" ? "ldl" : "blood_pressure"),
    source: source || "personal",
    condition,
    reasoning,
    citations,
    notMedication: false,
    understands: false,
  });
  const [matches, setMatches] = useState<Match[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const term = values.name.trim();

    if (term.length < 3) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const params = new URLSearchParams({ q: term });

      if (id) {
        params.set("except", id);
      }

      const response = await fetch(`/api/experiments/similar?${params.toString()}`);
      const body = (await response.json()) as Match[] | { ok?: boolean };

      if (!cancelled) {
        setMatches(Array.isArray(body) ? body : []);
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [id, values.name]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/experiments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name: values.name,
          what: values.what,
          amount: values.amount,
          length: Number(values.length),
          unit: values.unit,
          target: values.target,
          source: values.source,
          condition: values.condition,
          reasoning: values.reasoning,
          citations: values.citations,
          notMedication: values.notMedication,
          understands: values.understands,
        }),
      });
      const body = (await response.json()) as Result & { ok?: boolean; message?: string };

      if (!response.ok || !body.ok || !body.lane) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setResult(body);
    } finally {
      setPending(false);
    }
  }

  if (!editable) {
    return (
      <section className="propose-shell">
        <div className="propose-panel stack">
          <h2>{name}</h2>
          <p>This proposal can no longer be edited.</p>
          <Link className="btn-secondary" href="/missions">
            Back to challenges
          </Link>
        </div>
      </section>
    );
  }

  if (result?.lane === "green" && result.missionId && result.slug) {
    return (
      <section className="propose-shell">
        <div className="propose-panel stack">
          <p className="propose-kicker">Proposal</p>
          <h2>You&apos;re live!</h2>
          <p>Your experiment stays unlisted until 10 members join.</p>
          <div className="split-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(`${window.location.origin}/missions/${result.slug}`);
                setCopied(true);
              }}
            >
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
          <StartMission missionId={result.missionId} nextHref={`/missions/${result.slug}`} />
        </div>
      </section>
    );
  }

  if (result?.lane === "yellow") {
    return (
      <section className="propose-shell">
        <div className="propose-panel stack">
          <p className="propose-kicker">Proposal</p>
          <h2>Thanks!</h2>
          <p>
            {result.editing
              ? "A reviewer will check this edit, usually within a few days. The link is paused until then."
              : "A reviewer will check this, usually within a few days."}
          </p>
          {result.reason ? <p>{result.reason}</p> : null}
          <p className="stat-note">Email is not sent yet. It starts after the reminder service is connected.</p>
          <Link className="btn-secondary" href="/missions">
            Back to challenges
          </Link>
        </div>
      </section>
    );
  }

  if (result?.lane === "red") {
    return (
      <section className="propose-shell">
        <div className="propose-panel stack">
          <p className="propose-kicker">Proposal</p>
          <h2>We can&apos;t post this one.</h2>
          <p>{result.reason}</p>
          <p>Talk to a doctor before changing a medicine.</p>
          <Link className="btn-secondary" href="/missions">
            Back to challenges
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form className="propose-shell" onSubmit={submit}>
      <div className="propose-hero">
        <p className="propose-kicker">Community experiment</p>
        <h2>Shape a challenge others can try</h2>
        <p>
          Pick blood pressure, cholesterol, or both. Explain the reasoning, and cite the studies or sources that
          support it.
        </p>
      </div>

      <div className="propose-panel stack">
        <section className="propose-section stack">
          <div className="propose-section-head">
            <h3>Focus</h3>
            <p>Who this challenge is for.</p>
          </div>
          <div className="propose-condition-row" role="group" aria-label="Condition">
            {(
              [
                ["blood_pressure", "Blood pressure"],
                ["cholesterol", "Cholesterol"],
                ["both", "Both"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className="propose-condition"
                aria-pressed={values.condition === value}
                onClick={() =>
                  setValues({
                    ...values,
                    condition: value,
                    target:
                      value === "cholesterol"
                        ? values.target === "blood_pressure"
                          ? "ldl"
                          : values.target
                        : value === "blood_pressure"
                          ? values.target === "ldl" || values.target === "triglycerides"
                            ? "blood_pressure"
                            : values.target
                          : values.target,
                  })
                }
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="propose-section stack">
          <div className="propose-section-head">
            <h3>Challenge</h3>
            <p>What people will do, day by day.</p>
          </div>
          <label>
            Name
            <input
              className="field"
              required
              minLength={3}
              maxLength={80}
              value={values.name}
              onChange={(event) => {
                const nextName = event.target.value;
                setValues({ ...values, name: nextName });

                if (nextName.trim().length < 3) {
                  setMatches([]);
                }
              }}
            />
          </label>
          {matches.map((match) =>
            match.status === "live" || match.status === "unlisted" ? (
              <p key={match.slug}>
                Already exists: {match.name}.{" "}
                <Link href={`/missions/${match.slug}`}>Join instead?</Link>
              </p>
            ) : null,
          )}
          <label>
            What exactly do you do?
            <textarea
              className="field"
              required
              minLength={10}
              maxLength={1000}
              rows={4}
              value={values.what}
              onChange={(event) => setValues({ ...values, what: event.target.value })}
            />
          </label>
          <label>
            How much or how often?
            <input
              className="field"
              required
              maxLength={200}
              value={values.amount}
              onChange={(event) => setValues({ ...values, amount: event.target.value })}
            />
          </label>
          <div className="split-fields">
            <label>
              How long?
              <input
                className="field"
                required
                type="number"
                min={1}
                max={3650}
                value={values.length}
                onChange={(event) => setValues({ ...values, length: event.target.value })}
              />
            </label>
            <label>
              Unit
              <select
                className="field"
                value={values.unit}
                onChange={(event) => setValues({ ...values, unit: event.target.value })}
              >
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
              </select>
            </label>
          </div>
          <label>
            Target metric
            <select
              className="field"
              value={values.target}
              onChange={(event) => setValues({ ...values, target: event.target.value })}
            >
              <option value="blood_pressure">{targetLabel("blood_pressure")}</option>
              <option value="ldl">{targetLabel("ldl")}</option>
              <option value="triglycerides">{targetLabel("triglycerides")}</option>
              <option value="other">{targetLabel("other")}</option>
            </select>
          </label>
        </section>

        <section className="propose-section stack">
          <div className="propose-section-head">
            <h3>Why it should work</h3>
            <p>Share the reasoning and the sources behind it.</p>
          </div>
          <label>
            Reasoning
            <textarea
              className="field propose-reasoning"
              required
              minLength={20}
              maxLength={2000}
              rows={5}
              placeholder="In plain language, why should this change blood pressure, cholesterol, or both?"
              value={values.reasoning}
              onChange={(event) => setValues({ ...values, reasoning: event.target.value })}
            />
          </label>
          <label>
            Cite sources or studies
            <textarea
              className="field propose-citations"
              required
              minLength={8}
              maxLength={4000}
              rows={5}
              placeholder={"One source per line.\nExample: DASH trial summary | https://...\nOr paste a PubMed / journal URL."}
              value={values.citations}
              onChange={(event) => setValues({ ...values, citations: event.target.value })}
            />
          </label>
          <label>
            Where did this idea come from?
            <select
              className="field"
              value={values.source}
              onChange={(event) => setValues({ ...values, source: event.target.value })}
            >
              {ideaSources.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <p className="stat-note">Shown to members as: {sourceLabel(values.source)}.</p>
        </section>

        <section className="propose-section stack">
          <label className="check-row">
            <input
              type="checkbox"
              checked={values.notMedication}
              onChange={(event) => setValues({ ...values, notMedication: event.target.checked })}
              required
            />
            This doesn&apos;t involve changing prescription medication
          </label>
          <label className="check-row">
            <input
              type="checkbox"
              checked={values.understands}
              onChange={(event) => setValues({ ...values, understands: event.target.checked })}
              required
            />
            I understand Community Experiments are unproven
          </label>
          {message ? <p className="form-error">{message}</p> : null}
          <button className="btn-primary propose-submit" type="submit" disabled={pending}>
            {pending ? "Checking…" : id ? "Save changes" : "Propose challenge"}
          </button>
        </section>
      </div>
    </form>
  );
}
