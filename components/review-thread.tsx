"use client";

import { useState } from "react";

import { FlagButton } from "@/components/flag-button";
import type { PublicReview } from "@/lib/reviews/types";

export function ReviewThread({
  reviews,
  guest = false,
  preview = false,
}: {
  reviews: PublicReview[];
  guest?: boolean;
  preview?: boolean;
}) {
  if (reviews.length === 0) {
    return <p>No written ratings yet.</p>;
  }

  return (
    <ul className="review-thread">
      {reviews.map((review) => (
        <li key={review.id} className="review-card stack">
          <ReviewCard review={review} guest={guest || preview} />
        </li>
      ))}
    </ul>
  );
}

function ReviewCard({ review, guest }: { review: PublicReview; guest: boolean }) {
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
      <div className="review-card-head">
        <strong>{review.username}</strong>
        <span className="review-stars" aria-label={`${review.stars} of 5 stars`}>
          {[1, 2, 3, 4, 5].map((value) => (
            <span key={value} className={value <= review.stars ? "review-star is-on" : "review-star"} />
          ))}
          <span>{review.stars} of 5</span>
        </span>
        {review.verified ? <span className="badge">Verified numbers</span> : null}
        {when ? <span className="stat-note">{when}</span> : null}
      </div>
      {review.text ? <p>{review.text}</p> : <p className="stat-note">Rated without a written note.</p>}
      {guest ? (
        <p className="stat-note">Helpful · {helpful}</p>
      ) : review.mine ? (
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
