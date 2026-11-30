"use client";

import { useState } from "react";

import { FlagButton } from "@/components/flag-button";
import type { PublicReview } from "@/lib/reviews/types";

export function ReviewThread({ reviews }: { reviews: PublicReview[] }) {
  if (reviews.length === 0) {
    return <p>No written ratings yet.</p>;
  }

  return (
    <ul className="review-thread">
      {reviews.map((review) => (
        <li key={review.id} className="card stack">
          <ReviewCard review={review} />
        </li>
      ))}
    </ul>
  );
}

function ReviewCard({ review }: { review: PublicReview }) {
  const [helpful, setHelpful] = useState(review.helpful);
  const [voted, setVoted] = useState(review.voted);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const when = reviewDate(review.createdAt);

  async function toggle() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/reviews/helpful", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ratingId: review.id }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string; helpful?: number; voted?: boolean };

      if (!response.ok || !body.ok || typeof body.helpful !== "number" || typeof body.voted !== "boolean") {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setHelpful(body.helpful);
      setVoted(body.voted);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="badge-row">
        <strong>{review.username}</strong>
        <span>{review.stars} of 5 stars</span>
        {review.verified ? <span className="badge">Verified numbers</span> : null}
        {when ? <span className="stat-note">{when}</span> : null}
      </div>
      {review.text ? <p>{review.text}</p> : <p className="stat-note">Rated without a written note.</p>}
      {review.mine ? (
        <p className="stat-note">This is your rating.</p>
      ) : (
        <div className="split-actions">
          <button type="button" className="btn-secondary" aria-pressed={voted} onClick={toggle} disabled={pending}>
            {voted ? "Helpful · marked" : "Helpful"} · {helpful}
          </button>
          <FlagButton targetType="review" targetId={review.id} />
        </div>
      )}
      {message ? <p className="form-error">{message}</p> : null}
    </>
  );
}

function reviewDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}
