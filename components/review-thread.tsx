"use client";

import Link from "next/link";
import { useState } from "react";

import { FlagButton } from "@/components/flag-button";
import type { PublicReview } from "@/lib/reviews/types";

export function ReviewThread({
  reviews,
  guest = false,
  preview = false,
  replyHref,
}: {
  reviews: PublicReview[];
  guest?: boolean;
  preview?: boolean;
  replyHref?: string;
}) {
  if (reviews.length === 0) {
    return <p>No written ratings yet.</p>;
  }

  return (
    <ul className="review-thread">
      {reviews.map((review) => (
        <li key={review.id} className="review-card stack">
          <ReviewCard review={review} guest={guest || preview} replyHref={replyHref} />
        </li>
      ))}
    </ul>
  );
}

function ReviewCard({
  review,
  guest,
  replyHref,
}: {
  review: PublicReview;
  guest: boolean;
  replyHref?: string;
}) {
  const [helpful, setHelpful] = useState(review.helpful);
  const [voted, setVoted] = useState(review.voted);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const when = reviewDate(review.createdAt);
  const initial = review.username.slice(0, 1).toUpperCase();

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
      <div className="proof-review-card-head">
        <span className="proof-review-avatar" aria-hidden="true">
          {initial}
        </span>
        <div className="proof-review-who">
          <strong>{review.username}</strong>
          {when ? <span>{when}</span> : null}
        </div>
        <span className="proof-review-stars" aria-label={`${review.stars} of 5 stars`}>
          {[1, 2, 3, 4, 5].map((value) => (
            <StarIcon key={value} filled={value <= review.stars} />
          ))}
        </span>
      </div>
      {review.verified ? (
        <p className="proof-review-verified">
          <VerifiedIcon /> Verified numbers
        </p>
      ) : null}
      {review.text ? <p className="proof-review-text">{review.text}</p> : <p className="stat-note">Rated without a written note.</p>}
      {guest ? (
        <p className="stat-note">Helpful · {helpful}</p>
      ) : review.mine ? (
        <p className="stat-note">This is your rating.</p>
      ) : (
        <div className="proof-review-actions">
          <button type="button" className="proof-review-action" aria-pressed={voted} onClick={toggle} disabled={pending}>
            <ThumbIcon />
            Helpful{helpful > 0 ? ` · ${helpful}` : ""}
          </button>
          {replyHref ? (
            <Link className="proof-review-action" href={replyHref}>
              <ReplyIcon />
              Reply
            </Link>
          ) : null}
          <FlagButton targetType="review" targetId={review.id} buttonClass="proof-review-action" />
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

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6-4.4-4.3 6.1-.9L12 3Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VerifiedIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m8 12.2 2.4 2.4 5.2-5.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ThumbIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M8 11v9H5.5A1.5 1.5 0 0 1 4 18.5v-6A1.5 1.5 0 0 1 5.5 11H8Zm0 0 3.2-6.2A2 2 0 0 1 13 3.7h.2A2.3 2.3 0 0 1 15.4 6v3.2H20a2 2 0 0 1 2 2.3l-.9 7A2 2 0 0 1 19.1 20H8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ReplyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 12a8 8 0 0 1 8-8h1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M8 7 4 12l4 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M12 20a8 8 0 0 0 8-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
