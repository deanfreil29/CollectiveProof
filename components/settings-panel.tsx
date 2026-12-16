"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import type { MemberSettings } from "@/lib/account/types";
import { applyTextSize, readTextSize, TEXT_SIZES, type TextSize } from "@/lib/account/text-size";

export function SettingsPanel({ initial }: { initial: MemberSettings }) {
  const router = useRouter();
  const [settings, setSettings] = useState(initial);
  const [textSize, setTextSize] = useState<TextSize>("small");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    setTextSize(readTextSize());
  }, []);

  async function saveToggle(field: "shareCommunityReadings" | "showOnLeaderboard" | "ldlRetestReminder", value: boolean) {
    const previous = settings[field];
    setSettings((current) => ({ ...current, [field]: value }));
    setMessage(null);
    setBusy(field);

    try {
      const response = await fetch("/api/account/sharing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field, value }),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;

      if (!body?.ok) {
        setSettings((current) => ({ ...current, [field]: previous }));
        setMessage(body?.message ?? "Something went wrong. Try again.");
        return;
      }

      router.refresh();
    } catch {
      setSettings((current) => ({ ...current, [field]: previous }));
      setMessage("Something went wrong. Try again.");
    } finally {
      setBusy(null);
    }
  }

  function chooseTextSize(size: TextSize) {
    setTextSize(size);
    applyTextSize(size);
  }

  return (
    <div className="settings-page">
      <header className="settings-head">
        <h1 className="page-title">Settings</h1>
        <p className="page-kicker">Changes save by themselves.</p>
      </header>

      <section className="settings-block" aria-labelledby="settings-sharing">
        <h2 id="settings-sharing">Sharing</h2>
        <div className="settings-card">
          <SettingsRow
            title="Count my readings in community results"
            detail="Averaged with other members. Your username is never attached."
          >
            <SettingsSwitch
              label="Count my readings in community results"
              checked={settings.shareCommunityReadings}
              disabled={busy === "shareCommunityReadings"}
              onChange={(value) => void saveToggle("shareCommunityReadings", value)}
            />
          </SettingsRow>
          <SettingsRow
            title="Show me on the leaderboard"
            detail="Other members can see your username and points, never your readings."
          >
            <SettingsSwitch
              label="Show me on the leaderboard"
              checked={settings.showOnLeaderboard}
              disabled={busy === "showOnLeaderboard"}
              onChange={(value) => void saveToggle("showOnLeaderboard", value)}
            />
          </SettingsRow>
        </div>
      </section>

      <section className="settings-block" aria-labelledby="settings-reading">
        <h2 id="settings-reading">Reading and reminders</h2>
        <div className="settings-card">
          <SettingsRow title="Text size">
            <div className="settings-type" role="group" aria-label="Text size">
              {TEXT_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  className="settings-type-btn"
                  data-size={size}
                  aria-pressed={textSize === size}
                  aria-label={size === "small" ? "Smaller text" : size === "medium" ? "Default text" : "Larger text"}
                  onClick={() => chooseTextSize(size)}
                >
                  A
                </button>
              ))}
            </div>
          </SettingsRow>
          <SettingsRow title="Remind me to retest" detail="An email when your next LDL test is due.">
            <SettingsSwitch
              label="Remind me to retest"
              checked={settings.ldlRetestReminder}
              disabled={busy === "ldlRetestReminder"}
              onChange={(value) => void saveToggle("ldlRetestReminder", value)}
            />
          </SettingsRow>
        </div>
      </section>

      <section className="settings-block" aria-labelledby="settings-account">
        <h2 id="settings-account">Account</h2>
        <div className="settings-card">
          <SettingsRow title="Username" detail={settings.username}>
            <UsernameChange
              username={settings.username}
              onSaved={(username) => {
                setSettings((current) => ({ ...current, username }));
                router.refresh();
              }}
              onMessage={setMessage}
            />
          </SettingsRow>
          <SettingsRow title="Download my data" detail="Every reading, challenge and note, in one file.">
            <DownloadData onMessage={setMessage} />
          </SettingsRow>
          <SettingsRow title="Delete my account" detail="Removes your readings and username for good.">
            <DeleteAccount username={settings.username} onMessage={setMessage} />
          </SettingsRow>
        </div>
      </section>

      {message ? (
        <p className="settings-status" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}

function SettingsRow({
  title,
  detail,
  children,
}: {
  title: string;
  detail?: string;
  children: ReactNode;
}) {
  return (
    <div className="settings-row">
      <div className="settings-row-copy">
        <strong>{title}</strong>
        {detail ? <p>{detail}</p> : null}
      </div>
      {children}
    </div>
  );
}

function SettingsSwitch({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      className="settings-switch"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="settings-switch-knob" aria-hidden="true" />
    </button>
  );
}

function UsernameChange({
  username,
  onSaved,
  onMessage,
}: {
  username: string;
  onSaved: (username: string) => void;
  onMessage: (message: string | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [value, setValue] = useState(username);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValue(username);
  }, [username]);

  function show() {
    setError(null);
    setValue(username);
    dialogRef.current?.showModal();
    dialogRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  }

  async function save() {
    setPending(true);
    setError(null);
    onMessage(null);

    try {
      const response = await fetch("/api/account/username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: value }),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        username?: string;
      } | null;

      if (!body?.ok || typeof body.username !== "string") {
        setError(body?.message ?? "Something went wrong. Try again.");
        return;
      }

      onSaved(body.username);
      dialogRef.current?.close();
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className="settings-action" onClick={show}>
        Change
      </button>
      <dialog
        ref={dialogRef}
        className="meal-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close();
          }
        }}
      >
        <div className="history-head">
          <h2 id={titleId}>Change username</h2>
          <button type="button" className="history-close" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
        </div>
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <label className="flex flex-col gap-1 font-semibold" htmlFor="settings-username">
            Username
            <input
              id="settings-username"
              className="field font-normal"
              value={value}
              autoComplete="username"
              maxLength={20}
              onChange={(event) => setValue(event.target.value)}
            />
          </label>
          <p className="stat-note">3 to 20 letters, numbers, or underscores.</p>
          {error ? <p role="alert">{error}</p> : null}
          <button className="btn-primary" type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save username"}
          </button>
        </form>
      </dialog>
    </>
  );
}

function DownloadData({ onMessage }: { onMessage: (message: string | null) => void }) {
  const [pending, setPending] = useState(false);

  async function download() {
    setPending(true);
    onMessage(null);

    try {
      const response = await fetch("/api/account/export");

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { message?: string } | null;
        onMessage(body?.message ?? "The download could not start. Try again.");
        return;
      }

      const blob = await response.blob();
      const header = response.headers.get("Content-Disposition") || "";
      const match = /filename="([^"]+)"/.exec(header);
      const name = match?.[1] || "collective-proof-data.json";
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      onMessage("The download could not start. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <button type="button" className="settings-action" disabled={pending} onClick={() => void download()}>
      {pending ? "Preparing…" : "Download"}
    </button>
  );
}

function DeleteAccount({
  username,
  onMessage,
}: {
  username: string;
  onMessage: (message: string | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function show() {
    setConfirm("");
    setError(null);
    dialogRef.current?.showModal();
    dialogRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  }

  async function remove() {
    setPending(true);
    setError(null);
    onMessage(null);

    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm }),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;

      if (!body?.ok) {
        setError(body?.message ?? "Something went wrong. Try again.");
        return;
      }

      window.location.href = "/";
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className="settings-action settings-action-danger" onClick={show}>
        Delete
      </button>
      <dialog
        ref={dialogRef}
        className="meal-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close();
          }
        }}
      >
        <div className="history-head">
          <h2 id={titleId}>Delete my account</h2>
          <button type="button" className="history-close" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
        </div>
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            void remove();
          }}
        >
          <p>This removes your readings and username for good. It cannot be undone.</p>
          <label className="flex flex-col gap-1 font-semibold" htmlFor="settings-delete-confirm">
            Type {username} to confirm
            <input
              id="settings-delete-confirm"
              className="field font-normal"
              value={confirm}
              autoComplete="off"
              onChange={(event) => setConfirm(event.target.value)}
            />
          </label>
          {error ? <p role="alert">{error}</p> : null}
          <button
            className="btn-primary btn-warm"
            type="submit"
            disabled={pending || confirm !== username}
          >
            {pending ? "Deleting…" : "Delete my account"}
          </button>
        </form>
      </dialog>
    </>
  );
}
