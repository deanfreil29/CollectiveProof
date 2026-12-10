"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SeasonReviewClear({ entryId, username }: { entryId: string; username: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function clear() {
    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/seasons/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ entryId }),
      });
      const body = (await response.json()) as Record<string, unknown>;

      if (!body.ok) {
        setError(typeof body.message === "string" ? body.message : "Could not clear. Try again.");
        return;
      }

      router.refresh();
    } catch {
      setError("Could not clear. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <button
        type="button"
        className="btn-secondary btn-block"
        disabled={pending}
        aria-label={`Clear review for ${username}`}
        onClick={() => void clear()}
      >
        {pending ? "Clearing…" : "Looks right, rank it"}
      </button>
      {error ? (
        <p role="alert" className="form-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
