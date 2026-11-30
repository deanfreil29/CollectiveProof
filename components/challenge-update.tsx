"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ReadingForm, type ShareChallenge } from "@/components/reading-form";
import { localToday } from "@/lib/missions/progress";

export function UpdateChallenge({
  enrollmentId,
  name,
  done,
  challenges,
  unitPreference,
  suggested,
  label = "Check in",
  dialogTitle = label,
  tone = "quiet",
}: {
  enrollmentId: string;
  name: string;
  done: boolean;
  challenges: ShareChallenge[];
  unitPreference: "mg_dl" | "mmol_l";
  suggested?: string;
  label?: string;
  dialogTitle?: string;
  tone?: "quiet" | "primary" | "verified";
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [confirmed, setConfirmed] = useState(done);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setConfirmed(done);
  }, [done]);

  function show() {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>(".history-close")?.focus();
  }

  function hide() {
    dialogRef.current?.close();
  }

  async function confirmTask() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/missions/done", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, today: localToday() }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setConfirmed(true);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className={tone === "primary" ? "btn-primary" : tone === "verified" ? "btn-verified" : "btn-quiet"} onClick={show}>
        {tone === "verified" || tone === "primary" ? <CheckIcon /> : null}
        {label}
      </button>
      <dialog
        ref={dialogRef}
        className="update-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            hide();
          }
        }}
      >
        <div className="history-head">
          <h2 id={titleId}>{dialogTitle}</h2>
          <button type="button" className="history-close" onClick={hide}>
            Close
          </button>
        </div>
        <section className="task-confirm" aria-label={`Confirm ${name}`}>
          <p>Did you do this today?</p>
          <strong>{name}</strong>
          <button type="button" className="btn-primary" onClick={() => void confirmTask()} disabled={pending || confirmed}>
            {confirmed ? "Confirmed for today" : pending ? "Saving…" : "I did it"}
          </button>
          {message ? <p className="form-error">{message}</p> : null}
        </section>
        <ReadingForm challenges={challenges} unitPreference={unitPreference} suggested={suggested} embedded />
      </dialog>
    </>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 8.1 7.1 10.1 11.2 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
