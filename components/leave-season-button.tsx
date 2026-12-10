"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LeaveSeasonButton({
  slug,
  seasonName,
  canRejoin,
}: {
  slug: string;
  seasonName: string;
  canRejoin: boolean;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function leave() {
    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/seasons/leave", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const body = (await response.json()) as Record<string, unknown>;

      if (!body.ok) {
        setError(typeof body.message === "string" ? body.message : "Could not leave. Try again.");
        return;
      }

      router.push(canRejoin ? `/seasons/${slug}/register` : `/seasons/${slug}`);
      router.refresh();
    } catch {
      setError("Could not leave. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (!confirming) {
    return (
      <button type="button" className="btn-secondary btn-block" onClick={() => setConfirming(true)}>
        Leave {seasonName}
      </button>
    );
  }

  return (
    <div className="stack">
      <p>
        Leave {seasonName}? Your entry and bib number are removed. Your logged blood pressure and lab numbers stay in
        your log.
        {canRejoin ? " You can sign up again now." : " Registration is closed, so you would not be able to sign up again."}
      </p>
      <button type="button" className="btn-primary btn-block" disabled={pending} onClick={() => void leave()}>
        {pending ? "Leaving…" : "Yes, leave this season"}
      </button>
      <button type="button" className="btn-secondary btn-block" disabled={pending} onClick={() => setConfirming(false)}>
        Stay entered
      </button>
      {error ? (
        <p role="alert" className="form-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
