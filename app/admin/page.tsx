import type { Metadata } from "next";
import Link from "next/link";

import { DeskState, EventDecisions, ExperimentDecisions, ReviewDecisions } from "@/components/admin-desk";
import { loadStaff } from "@/lib/admin/load";
import { MANUAL_REVIEW_REASON, sourceLabel } from "@/lib/experiments/types";
import { targetLabel } from "@/lib/missions/types";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Review queue",
  "Collective Proof admin review queue.",
);

type Experiment = {
  id: string;
  name: string;
  slug: string;
  what: string;
  amount: string | null;
  days: number;
  target: string;
  targets?: string[];
  source: string | null;
  lane: string | null;
  reason: string | null;
  reasoning?: string | null;
  sources?: { label?: string; url?: string | null }[];
  conditions?: string[];
  proposer: string;
};

const conditionNames: Record<string, string> = {
  blood_pressure: "Blood pressure",
  cholesterol: "Cholesterol",
};

type EventRow = {
  id: string;
  name: string;
  startsAt: string;
  officialUrl: string | null;
  status: string;
};

type HeldReview = {
  id: string;
  text: string | null;
  stars: number;
  username: string;
  reason: string | null;
  targetName: string;
};

export default async function ReviewQueuePage() {
  const loaded = await loadStaff("staff_queue");

  if (loaded.state !== "ready") {
    return <DeskState state={loaded.state} message={loaded.data.message} />;
  }

  const experiments = asRows<Experiment>(loaded.data.experiments);
  const events = asRows<EventRow>(loaded.data.events);
  const reviews = asRows<HeldReview>(loaded.data.reviews);
  const empty = experiments.length === 0 && events.length === 0 && reviews.length === 0;

  return (
    <div className="stack">
      <h1>Review queue</h1>
      {empty ? <p>Nothing is waiting.</p> : null}
      {experiments.map((experiment) => (
        <article key={experiment.id} className="card stack">
          <h2>{experiment.name}</h2>
          <p>Proposed by {experiment.proposer}</p>
          <p>{experiment.what}</p>
          <p>
            {experiment.amount} · {experiment.days} days · {targetNames(experiment)} ·{" "}
            {sourceLabel(experiment.source ?? "personal")}
            {experiment.conditions?.length
              ? ` · ${experiment.conditions.map((slug) => conditionNames[slug] ?? slug).join(" and ")}`
              : null}
          </p>
          {experiment.reasoning ? (
            <>
              <h3>Why it should help</h3>
              <p>{experiment.reasoning}</p>
            </>
          ) : null}
          {experiment.sources?.length ? (
            <>
              <h3>Sources</h3>
              <ul>
                {experiment.sources.map((source, index) => (
                  <li key={`${source.label ?? source.url}-${index}`}>
                    {source.url ? (
                      <a href={source.url} target="_blank" rel="noopener noreferrer">
                        {source.label || source.url}
                      </a>
                    ) : (
                      source.label
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {experiment.reason && experiment.reason !== MANUAL_REVIEW_REASON ? (
            <p>Note: {experiment.reason}</p>
          ) : null}
          <Link href={`/missions/${experiment.slug}`} target="_blank">
            Open the challenge page
          </Link>
          <ExperimentDecisions id={experiment.id} />
        </article>
      ))}
      {events.map((event) => (
        <article key={event.id} className="card stack">
          <h2>{event.name}</h2>
          <p>
            {event.status === "live" ? "Live without an official link." : "Waiting for review."}{" "}
            {event.officialUrl ? event.officialUrl : "No official link yet."}
          </p>
          <EventDecisions id={event.id} />
        </article>
      ))}
      {reviews.map((review) => (
        <article key={review.id} className="card stack">
          <h2>{review.targetName}</h2>
          <p>
            {review.username} · {review.stars} of 5 stars
          </p>
          {review.text ? <p>{review.text}</p> : null}
          {review.reason ? <p>{review.reason}</p> : null}
          <ReviewDecisions id={review.id} />
        </article>
      ))}
    </div>
  );
}

function targetNames(experiment: Experiment) {
  const raw = experiment.targets?.length ? experiment.targets : [experiment.target];
  const names = raw.map((target) => targetLabel(target));
  return names.filter((name, index) => names.indexOf(name) === index).join(", ");
}

function asRows<T>(value: unknown) {
  return Array.isArray(value) ? (value as T[]) : [];
}
