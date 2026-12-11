"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { LeaderboardOptOutField } from "@/components/leaderboard-opt-out";

export function LeaderboardSetting({
  initialOptOut,
}: {
  initialOptOut: boolean;
}) {
  const router = useRouter();
  const [optOut, setOptOut] = useState(initialOptOut);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/account/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leaderboardOptOut: optOut }),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        leaderboardOptOut?: boolean;
      } | null;

      if (!body?.ok) {
        setMessage(body?.message ?? "Something went wrong. Try again.");
        return;
      }

      setOptOut(body.leaderboardOptOut === true);
      setMessage(
        body.leaderboardOptOut
          ? "You are off the leaderboard. Shared readings still count in community totals."
          : "You will appear on the Proof Board when you have points.",
      );
      router.refresh();
    } catch {
      setMessage("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={onSubmit}>
      <h2>Proof Board</h2>
      <p>
        Opting out hides your username and points from the named ranking. Shared readings still count in
        community challenge outcomes, without your name or personal results.
      </p>
      <LeaderboardOptOutField
        checked={optOut}
        onChange={(value) => {
          setOptOut(value);
          setMessage(null);
        }}
      />
      {message ? <p role="status">{message}</p> : null}
      <button className="btn-primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
