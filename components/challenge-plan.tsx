"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { privateNoteKey } from "@/components/private-plan";
import {
  displayedPlanValue,
  parsePlanLines,
  planPromptsFor,
  serializePlanLines,
  spokenPlanBlank,
  type PlanAnswer,
  type PlanPrompt,
} from "@/lib/missions/plan-prompts";

const PROMPT_MAX = 60;
const OWN_MAX = 160;
const OWN_CAP = 8;

type RowState = { value: string; hidden: boolean };
type OwnLine = { id: string; text: string };

function subscribePlanNote() {
  return () => {};
}

function readStoredPlanNote(missionId?: string, enrollmentId?: string, guest?: boolean) {
  if (enrollmentId || guest || !missionId) {
    return "";
  }

  return window.sessionStorage.getItem(privateNoteKey(missionId))?.trim() ?? "";
}

function linesFromNote(raw: string): OwnLine[] {
  return parsePlanLines(raw).map((text, index) => ({ id: `n${index}`, text }));
}

function ownKey(id: string) {
  return `own:${id}`;
}

function isOwnKey(key: string) {
  return key.startsWith("own:");
}

export function YourPlan({
  slug,
  guest = false,
  enrollmentId,
  missionId,
  initialAnswers = [],
  initialNote = "",
}: {
  slug: string;
  guest?: boolean;
  enrollmentId?: string;
  missionId?: string;
  initialAnswers?: PlanAnswer[];
  initialNote?: string | null;
}) {
  const titleId = useId();
  const prompts = useMemo(() => planPromptsFor(slug), [slug]);
  const login = `/login?next=${encodeURIComponent(`/missions/${slug}`)}`;
  const [rows, setRows] = useState<Record<string, RowState>>(() => rowsFrom(prompts, initialAnswers));
  const storedNote = useSyncExternalStore(
    subscribePlanNote,
    () => readStoredPlanNote(missionId, enrollmentId, guest),
    () => "",
  );
  const [own, setOwn] = useState<OwnLine[] | null>(null);
  const ownLines = own ?? linesFromNote((initialNote ?? "").trim() || storedNote);
  const [typingKey, setTypingKey] = useState<string | null>(null);
  const [typingDraft, setTypingDraft] = useState("");
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const rowsRef = useRef(rows);
  const ownRef = useRef(ownLines);
  const typingDraftRef = useRef("");
  const typingKeyRef = useRef<string | null>(null);
  const nextOwn = useRef(ownLines.length);

  useEffect(() => {
    ownRef.current = ownLines;
  }, [ownLines]);

  function flashSaved() {
    setStatus("saved");
    setError("");
  }

  function fail(message: string) {
    setStatus("error");
    setError(message);
  }

  async function persistAnswer(key: string, next: RowState) {
    if (guest) {
      return;
    }

    const response = await fetch("/api/missions/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        key,
        value: next.value.trim().slice(0, PROMPT_MAX),
        hidden: next.hidden,
      }),
    });
    const body = (await response.json()) as { ok?: boolean; message?: string };

    if (!response.ok || !body.ok) {
      fail(body.message || "Couldn't save. Check your connection.");
      return;
    }

    flashSaved();
  }

  function saveAnswerNow(key: string, next: RowState) {
    rowsRef.current = { ...rowsRef.current, [key]: next };
    setRows(rowsRef.current);
    void persistAnswer(key, next);
  }

  async function persistOwn(next: OwnLine[]) {
    ownRef.current = next;
    setOwn(next);

    if (guest) {
      return;
    }

    const packed = serializePlanLines(next.map((line) => line.text));

    if (!enrollmentId) {
      if (missionId) {
        if (packed) {
          window.sessionStorage.setItem(privateNoteKey(missionId), packed);
        } else {
          window.sessionStorage.removeItem(privateNoteKey(missionId));
        }
      }
      flashSaved();
      return;
    }

    const response = await fetch("/api/missions/private-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrollmentId, plan: packed }),
    });
    const body = (await response.json()) as { ok?: boolean; message?: string; privatePlan?: string | null };

    if (!response.ok || !body.ok) {
      fail(body.message || "Couldn't save. Check your connection.");
      return;
    }

    flashSaved();
  }

  function stopTyping(key: string | null, raw: string) {
    if (!key || typingKeyRef.current !== key) {
      return;
    }

    typingKeyRef.current = null;
    setTypingKey(null);
    setTypingDraft("");
    typingDraftRef.current = "";

    if (isOwnKey(key)) {
      const id = key.slice(4);
      const trimmed = raw.trim().slice(0, OWN_MAX);
      const next = trimmed
        ? ownRef.current.map((line) => (line.id === id ? { ...line, text: trimmed } : line))
        : ownRef.current.filter((line) => line.id !== id);
      const previous = serializePlanLines(ownRef.current.map((line) => line.text));
      const packed = serializePlanLines(next.map((line) => line.text));

      if (packed === previous) {
        ownRef.current = next;
        setOwn(next);
        return;
      }

      void persistOwn(next);
      return;
    }

    const trimmed = raw.trim().slice(0, PROMPT_MAX);
    if (trimmed) {
      saveAnswerNow(key, { ...(rowsRef.current[key] ?? { value: "", hidden: false }), value: trimmed });
    }
  }

  function cancelTyping() {
    const key = typingKeyRef.current;
    typingKeyRef.current = null;
    setTypingKey(null);
    setTypingDraft("");
    typingDraftRef.current = "";

    if (key && isOwnKey(key)) {
      const id = key.slice(4);
      const line = ownRef.current.find((item) => item.id === id);
      if (line && !line.text.trim()) {
        const next = ownRef.current.filter((item) => item.id !== id);
        ownRef.current = next;
        setOwn(next);
      }
    }
  }

  function startTyping(key: string) {
    typingKeyRef.current = key;
    setTypingKey(key);
    setTypingDraft("");
    typingDraftRef.current = "";
  }

  function addOwnLine() {
    if (guest || ownRef.current.length >= OWN_CAP) {
      return;
    }

    if (typingKeyRef.current) {
      stopTyping(typingKeyRef.current, typingDraftRef.current);
    }

    nextOwn.current += 1;
    const id = `n${nextOwn.current}`;
    const next = [...ownRef.current, { id, text: "" }];
    ownRef.current = next;
    setOwn(next);
    startTyping(ownKey(id));
  }

  useEffect(() => {
    if (!typingKey) {
      return;
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest(".your-plan-blank, .your-plan-own-blank, .your-plan-edit, .your-plan-hide")) {
        return;
      }
      stopTyping(typingKey, typingDraftRef.current);
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        cancelTyping();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [typingKey]);

  const visible = prompts.filter((prompt) => !rows[prompt.key]?.hidden);

  return (
    <section className="protocol-card your-plan" aria-labelledby={titleId}>
      <div className="your-plan-head">
        <div className="your-plan-title-row">
          <h2 id={titleId} className="your-plan-title">
            My personal plan
          </h2>
          {status === "saved" ? (
            <span className="your-plan-saved">
              <SavedCheck />
              Saved
            </span>
          ) : null}
        </div>
        {guest ? (
          <p className="your-plan-subtitle">
            Create an account to save your plan.{" "}
            <Link className="your-plan-account" href="/signup">
              Create account
            </Link>
            <Link className="your-plan-account" href={login}>
              Log in
            </Link>
          </p>
        ) : null}
      </div>

      {visible.map((prompt) => {
        const row = rows[prompt.key] ?? { value: "", hidden: false };
        const shown = displayedPlanValue(prompt, row.value);
        const typing = typingKey === prompt.key;
        const fieldId = `${titleId}-${prompt.key}`;
        const fieldWidth = `${Math.min(28, Math.max(8, (typing ? Math.max(shown.length, typingDraft.length) : shown.length) + 1))}ch`;

        return (
          <div key={prompt.key} className="your-plan-prompt">
            <div className="your-plan-row">
              <p className="your-plan-line">
                <span>{prompt.before}</span>
                {typing ? (
                  <span className="your-plan-edit" onPointerDown={(event) => event.stopPropagation()}>
                    <PlanBlank
                      id={fieldId}
                      value={typingDraft}
                      maxLength={PROMPT_MAX}
                      disabled={guest}
                      placeholder={shown}
                      ariaLabel={spokenPlanBlank(prompt)}
                      width={fieldWidth}
                      onChange={(value) => {
                        typingDraftRef.current = value;
                        setTypingDraft(value);
                      }}
                      onCommit={(value) => stopTyping(prompt.key, value)}
                    />
                    <RemoveLine
                      label={`Remove prompt: ${spokenPlanBlank(prompt)}`}
                      disabled={guest}
                      onRemove={() => {
                        const typed = typingKeyRef.current === prompt.key ? typingDraftRef.current.trim().slice(0, PROMPT_MAX) : "";
                        if (typingKeyRef.current === prompt.key) {
                          typingKeyRef.current = null;
                          setTypingKey(null);
                          setTypingDraft("");
                          typingDraftRef.current = "";
                        }
                        saveAnswerNow(prompt.key, {
                          value: typed || (rowsRef.current[prompt.key]?.value ?? row.value),
                          hidden: true,
                        });
                      }}
                    />
                  </span>
                ) : (
                  <button
                    type="button"
                    className="your-plan-word"
                    aria-label={`Change: ${spokenPlanBlank(prompt).replace("blank", shown || "blank")}`}
                    disabled={guest}
                    onClick={() => startTyping(prompt.key)}
                  >
                    <span>{shown || "…"}</span>
                    <PencilIcon />
                  </button>
                )}
                {prompt.after ? <span>{prompt.after}</span> : null}
              </p>
            </div>
          </div>
        );
      })}

      {ownLines
        .filter((line) => line.text.trim() || typingKey === ownKey(line.id))
        .map((line) => {
        const key = ownKey(line.id);
        const typing = typingKey === key;
        const shown = line.text;
        const fieldId = `${titleId}-${key}`;
        const placeholder = shown || "Your own line";
        const fieldWidth = `${Math.min(32, Math.max(12, (typing ? Math.max(placeholder.length, typingDraft.length) : placeholder.length) + 1))}ch`;

        return (
          <div key={line.id} className="your-plan-own">
            <div className="your-plan-row">
              {typing ? (
                <span className="your-plan-edit" onPointerDown={(event) => event.stopPropagation()}>
                  <PlanBlank
                    id={fieldId}
                    className="your-plan-own-blank"
                    value={typingDraft}
                    maxLength={OWN_MAX}
                    disabled={guest}
                    placeholder={placeholder}
                    ariaLabel="Your own line"
                    width={fieldWidth}
                    onChange={(value) => {
                      typingDraftRef.current = value;
                      setTypingDraft(value);
                    }}
                    onCommit={(value) => stopTyping(key, value)}
                  />
                  <RemoveLine
                    label={`Remove line: ${shown || "your own line"}`}
                    disabled={guest}
                    onRemove={() => {
                      if (typingKeyRef.current === key) {
                        typingKeyRef.current = null;
                        setTypingKey(null);
                        setTypingDraft("");
                        typingDraftRef.current = "";
                      }
                      void persistOwn(ownRef.current.filter((item) => item.id !== line.id));
                    }}
                  />
                </span>
              ) : (
                <button
                  type="button"
                  className="your-plan-own-word"
                  aria-label={`Edit line: ${shown}`}
                  disabled={guest}
                  onClick={() => startTyping(key)}
                >
                  <span>{shown}</span>
                  <PencilIcon />
                </button>
              )}
            </div>
          </div>
        );
      })}

      <button
        type="button"
        className="your-plan-add"
        disabled={guest || ownLines.length >= OWN_CAP}
        onClick={addOwnLine}
      >
        <span aria-hidden="true">+</span> Add your own line
      </button>

      {status === "error" && error ? <p className="form-error">{error}</p> : null}
    </section>
  );
}

function RemoveLine({
  label,
  disabled,
  onRemove,
}: {
  label: string;
  disabled: boolean;
  onRemove: () => void;
}) {
  return (
    <button
      type="button"
      className="your-plan-hide"
      aria-label={label}
      disabled={disabled}
      onPointerDown={(event) => {
        event.preventDefault();
        onRemove();
      }}
      onClick={(event) => event.preventDefault()}
    >
      <span aria-hidden="true">×</span>
    </button>
  );
}

function PlanBlank({
  id,
  className = "your-plan-blank",
  value,
  maxLength,
  disabled,
  placeholder,
  ariaLabel,
  width,
  onChange,
  onCommit,
}: {
  id: string;
  className?: string;
  value: string;
  maxLength: number;
  disabled: boolean;
  placeholder: string;
  ariaLabel: string;
  width?: string;
  onChange: (value: string) => void;
  onCommit: (value: string) => void;
}) {
  return (
    <input
      id={id}
      className={className}
      value={value}
      maxLength={maxLength}
      autoFocus
      disabled={disabled}
      placeholder={placeholder}
      enterKeyHint="done"
      aria-label={ariaLabel}
      style={width ? { width } : undefined}
      onPointerDown={(event) => event.stopPropagation()}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onCommit(event.currentTarget.value);
        }
      }}
      onBlur={(event) => onCommit(event.currentTarget.value)}
    />
  );
}

function rowsFrom(prompts: PlanPrompt[], answers: PlanAnswer[]): Record<string, RowState> {
  const byKey = new Map(answers.map((answer) => [answer.key, answer]));
  const rows: Record<string, RowState> = {};

  for (const prompt of prompts) {
    const saved = byKey.get(prompt.key);
    rows[prompt.key] = { value: saved?.value ?? "", hidden: saved?.hidden === true };
  }

  return rows;
}

function PencilIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M11.4 2.3a1.2 1.2 0 0 1 1.7 1.7L6 11.1 3 12l.9-3 7.5-6.7Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SavedCheck() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.2 8.2 6.4 11.4 12.8 4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
