"use client";

import { useState } from "react";

export function FlagButton({
  targetType,
  targetId,
  flagged = false,
  buttonClass = "btn-secondary",
}: {
  targetType: "mission" | "event" | "review";
  targetId: string;
  flagged?: boolean;
  buttonClass?: string;
}) {
  const [done, setDone] = useState(flagged);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function flag() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setDone(true);
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return <p className="stat-note">You flagged this.</p>;
  }

  return (
    <div className="stack">
      <button type="button" className={buttonClass} onClick={flag} disabled={pending}>
        {pending ? "Sending…" : "Flag"}
      </button>
      {message ? <p className="form-error">{message}</p> : null}
    </div>
  );
}
