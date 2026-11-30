import type { Metadata } from "next";

import { DeskState, EventDecisions, ExperimentDecisions, ReviewDecisions } from "@/components/admin-desk";
import { loadStaff } from "@/lib/admin/load";
import { sourceLabel } from "@/lib/experiments/types";
import { targetLabel } from "@/lib/missions/types";

export const metadata: Metadata = { title: "Review queue" };

type Experiment = {
  id: string;
  name: string;
  what: string;
  amount: string | null;
  days: number;
  target: string;
  source: string | null;
  lane: string | null;
  reason: string | null;
  proposer: string;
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
            {experiment.amount} · {experiment.days} days · {targetLabel(experiment.target)} ·{" "}
            {sourceLabel(experiment.source ?? "personal")}
          </p>
          <p>
            Automatic check: {experiment.lane ?? "yellow"}. {experiment.reason}
          </p>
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

function asRows<T>(value: unknown) {
  return Array.isArray(value) ? (value as T[]) : [];
}
