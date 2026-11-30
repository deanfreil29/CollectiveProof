"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { ReadingEntry } from "@/lib/readings/entries";

export function ReadingEntries({
  title,
  empty,
  entries,
}: {
  title: string;
  empty: string;
  entries: ReadingEntry[];
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function remove(entry: ReadingEntry) {
    setPending(entry.key);
    setMessage("");

    try {
      const response = await fetch("/api/missions/readings", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: entry.ids }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setConfirming(null);
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="card stack reading-entries">
      <h2>{title}</h2>
      {entries.length === 0 ? <p>{empty}</p> : null}
      {message ? <p className="form-error">{message}</p> : null}
      <ul className="reading-list">
        {entries.map((entry) => (
          <li key={entry.key}>
            <span>
              {entry.label}
              <small>
                {new Date(entry.measuredAt).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
                {entry.backdated ? " · backdated" : ""}
              </small>
            </span>
            {confirming === entry.key ? (
              <span className="reading-delete-confirm">
                <button type="button" className="reading-delete" disabled={pending === entry.key} onClick={() => void remove(entry)}>
                  {pending === entry.key ? "Deleting…" : "Delete"}
                </button>
                <button type="button" className="reading-keep" onClick={() => setConfirming(null)}>
                  Keep
                </button>
              </span>
            ) : (
              <button type="button" className="reading-delete" onClick={() => setConfirming(entry.key)}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
