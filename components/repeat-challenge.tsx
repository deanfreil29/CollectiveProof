"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RepeatChallenge({ enrollmentId }: { enrollmentId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function repeat() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/missions/repeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="repeat-challenge">
      <button type="button" className="btn-secondary" onClick={() => void repeat()} disabled={pending}>
        {pending ? "Restarting…" : "Restart"}
      </button>
      {message ? <p className="form-error">{message}</p> : null}
    </div>
  );
}
