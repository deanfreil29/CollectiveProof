"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";

const EMPTY_PROMPT = "Write a personal plan for this challenge. Only you can see it.";
const NOTE_KEY = "cp-private-note:";

export function privateNoteKey(missionId: string) {
  return `${NOTE_KEY}${missionId}`;
}

export function PrivatePlan({
  enrollmentId,
  missionId,
  initial = "",
}: {
  enrollmentId?: string;
  missionId?: string;
  initial?: string | null;
}) {
  const router = useRouter();
  const titleId = useId();
  const fieldId = useId();
  const starting = (initial ?? "").trim();
  const [plan, setPlan] = useState(starting);
  const [draft, setDraft] = useState(starting);
  const [editing, setEditing] = useState(!starting);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (enrollmentId || !missionId || starting) {
      return;
    }

    const stored = readStoredNote(missionId);
    if (!stored) {
      return;
    }

    setPlan(stored.trim());
    setDraft(stored);
    setEditing(!stored.trim());
  }, [enrollmentId, missionId, starting]);

  function remember(value: string) {
    if (!enrollmentId && missionId) {
      window.sessionStorage.setItem(privateNoteKey(missionId), value);
    }
  }

  function startEdit() {
    setDraft(plan);
    setMessage("");
    setEditing(true);
  }

  function cancelEdit() {
    setDraft(plan);
    setMessage("");
    setEditing(plan ? false : true);
  }

  async function save() {
    setPending(true);
    setMessage("");

    if (!enrollmentId) {
      const next = draft.trim();
      remember(draft);
      setPlan(next);
      setDraft(next);
      setEditing(!next);
      setMessage(next ? "Start the challenge to keep this plan." : "");
      setPending(false);
      return;
    }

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
      setEditing(!saved);
      if (missionId) {
        window.sessionStorage.removeItem(privateNoteKey(missionId));
      }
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
          My personal plan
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
            My personal plan
          </label>
          <textarea
            id={fieldId}
            className="field private-plan-field"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              remember(event.target.value);
            }}
            maxLength={2000}
            rows={3}
            placeholder={EMPTY_PROMPT}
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

function readStoredNote(missionId: string) {
  if (typeof window === "undefined") {
    return "";
  }

  return window.sessionStorage.getItem(privateNoteKey(missionId)) ?? "";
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
