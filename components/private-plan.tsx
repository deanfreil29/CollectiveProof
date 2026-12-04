"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";

const EMPTY_PROMPT = "Write a specific plan for this challenge — what you will do differently.";

export function PrivatePlan({
  enrollmentId,
  initial = "",
}: {
  enrollmentId: string;
  initial?: string | null;
}) {
  const router = useRouter();
  const titleId = useId();
  const fieldId = useId();
  const starting = (initial ?? "").trim();
  const [plan, setPlan] = useState(starting);
  const [draft, setDraft] = useState(starting);
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  function startEdit() {
    setDraft(plan);
    setMessage("");
    setEditing(true);
  }

  function cancelEdit() {
    setDraft(plan);
    setMessage("");
    setEditing(false);
  }

  async function save() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/missions/private-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, plan: draft }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string; privatePlan?: string | null };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      const saved = typeof body.privatePlan === "string" ? body.privatePlan.trim() : draft.trim();
      setPlan(saved);
      setDraft(saved);
      setEditing(false);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="private-plan" aria-labelledby={titleId}>
      <div className="private-plan-head">
        <span className="private-plan-lock" aria-hidden="true">
          <LockIcon />
        </span>
        <h3 id={titleId} className="private-plan-title">
          My private plan
          <span className="private-plan-note"> · Only visible to you</span>
        </h3>
        {editing ? null : (
          <button type="button" className="private-plan-edit" onClick={startEdit}>
            Edit
          </button>
        )}
      </div>
      {editing ? (
        <div className="private-plan-editor">
          <label className="sr-only" htmlFor={fieldId}>
            My private plan
          </label>
          <textarea
            id={fieldId}
            className="field private-plan-field"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={2000}
            rows={3}
            placeholder={EMPTY_PROMPT}
            autoFocus
          />
          {message ? <p className="form-error">{message}</p> : null}
          <div className="private-plan-actions">
            <button type="button" className="btn-primary" onClick={() => void save()} disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </button>
            <button type="button" className="btn-secondary" onClick={cancelEdit} disabled={pending}>
              Cancel
            </button>
          </div>
        </div>
      ) : plan ? (
        <p className="private-plan-body">{plan}</p>
      ) : (
        <p className="private-plan-empty">{EMPTY_PROMPT}</p>
      )}
    </section>
  );
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
