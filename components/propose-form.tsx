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

export function ProposeForm({
  id,
  name,
  what,
  amount,
  days,
  target,
  source,
  condition,
  editable,
}: {
  id?: string;
  name: string;
  what: string;
  amount: string;
  days: number;
  target: string;
  source: string;
  condition: "blood_pressure" | "cholesterol";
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
    notMedication: false,
    understands: false,
  });
  const [matches, setMatches] = useState<Match[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const conditionName = condition === "cholesterol" ? "cholesterol" : "blood pressure";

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
          condition,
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
      <section className="card stack">
        <h2>{name}</h2>
        <p>This proposal can no longer be edited.</p>
        <Link className="btn-secondary" href="/missions">
          Back to challenges
        </Link>
      </section>
    );
  }

  if (result?.lane === "green" && result.missionId && result.slug) {
    return (
      <section className="card stack">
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
      </section>
    );
  }

  if (result?.lane === "yellow") {
    return (
      <section className="card stack">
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
      </section>
    );
  }

  if (result?.lane === "red") {
    return (
      <section className="card stack">
        <h2>We can&apos;t post this one.</h2>
        <p>{result.reason}</p>
        <p>Talk to a doctor before changing a medicine.</p>
        <Link className="btn-secondary" href="/missions">
          Back to challenges
        </Link>
      </section>
    );
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <p>This proposal is for {conditionName}.</p>
      <label>
        Name
        <input
          className="field"
          required
          minLength={3}
          maxLength={80}
          value={values.name}
          onChange={(event) => {
            const name = event.target.value;
            setValues({ ...values, name });

            if (name.trim().length < 3) {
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
        Target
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
      <button className="btn-primary" type="submit" disabled={pending}>
        {pending ? "Checking…" : id ? "Save changes" : "Propose experiment"}
      </button>
    </form>
  );
}
