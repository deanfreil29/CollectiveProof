"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import { clearRecoveryHandoff, takeRecoveryHandoff } from "@/lib/auth/recovery-handoff";
import { publicAuthMessage } from "@/lib/auth/public-error";
import { parseNewPassword, parseResetIdentifier } from "@/lib/auth/reset-input";
import { createBrowserSupabase, createRecoveryBrowser } from "@/lib/supabase/browser";

type Phase = "checking" | "ready" | "missing" | "saved";
type Mode = "local" | "cookie";

type Outcome =
  | { phase: "ready"; client: SupabaseClient; mode: Mode }
  | { phase: "missing"; message: string | null };

const LINK_PROBLEM = "This reset link is invalid or has expired. Request a new email.";
const OPEN_EMAIL = "Open the reset link in your email. It brings you here to choose a new password.";

let establishTask: Promise<Outcome> | null = null;

function verifierMessage(message: string) {
  if (/verifier/i.test(message)) {
    return "Open the reset link in the same browser that requested it, or request a new email.";
  }

  return publicAuthMessage(message, LINK_PROBLEM);
}

async function establish(): Promise<Outcome> {
  if (!establishTask) {
    establishTask = runEstablish();
  }

  return establishTask;
}

async function runEstablish(): Promise<Outcome> {
  const recovery = createRecoveryBrowser();

  if (!recovery) {
    return {
      phase: "missing",
      message: "Add the Supabase values to cp-app/.env.local, then restart the app.",
    };
  }

  const handoff = takeRecoveryHandoff();

  if (handoff?.kind === "implicit") {
    const { error } = await recovery.auth.setSession({
      access_token: handoff.accessToken,
      refresh_token: handoff.refreshToken,
    });
    clearRecoveryHandoff();

    if (error) {
      return { phase: "missing", message: publicAuthMessage(error.message, LINK_PROBLEM) };
    }

    return { phase: "ready", client: recovery, mode: "local" };
  }

  if (handoff?.kind === "token_hash") {
    const { error } = await recovery.auth.verifyOtp({
      type: "recovery",
      token_hash: handoff.tokenHash,
    });
    clearRecoveryHandoff();

    if (error) {
      return { phase: "missing", message: publicAuthMessage(error.message, LINK_PROBLEM) };
    }

    return { phase: "ready", client: recovery, mode: "local" };
  }

  if (handoff?.kind === "code") {
    const browser = createBrowserSupabase();
    clearRecoveryHandoff();

    if (!browser) {
      return {
        phase: "missing",
        message: "Add the Supabase values to cp-app/.env.local, then restart the app.",
      };
    }

    const { error } = await browser.auth.exchangeCodeForSession(handoff.code);

    if (error) {
      return { phase: "missing", message: verifierMessage(error.message) };
    }

    return { phase: "ready", client: browser, mode: "cookie" };
  }

  if (handoff?.kind === "problem") {
    clearRecoveryHandoff();
    return { phase: "missing", message: publicAuthMessage(handoff.message, LINK_PROBLEM) };
  }

  const { data, error } = await recovery.auth.getSession();

  if (!error && data.session) {
    return { phase: "ready", client: recovery, mode: "local" };
  }

  return { phase: "missing", message: null };
}

export function ResetPasswordForm({ configured = true }: { configured?: boolean }) {
  const router = useRouter();
  const clientRef = useRef<SupabaseClient | null>(null);
  const modeRef = useRef<Mode>("local");
  const [phase, setPhase] = useState<Phase>(configured ? "checking" : "missing");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(
    configured ? null : "Add the Supabase values to cp-app/.env.local, then restart the app.",
  );
  const [tone, setTone] = useState<"alert" | "status">("alert");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!configured) {
      return;
    }

    let cancelled = false;

    establish()
      .then((outcome) => {
        if (cancelled) {
          return;
        }

        if (outcome.phase === "ready") {
          clientRef.current = outcome.client;
          modeRef.current = outcome.mode;
          setMessage(null);
          setPhase("ready");
          return;
        }

        setTone("alert");
        setMessage(outcome.message);
        setPhase("missing");
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }

        const text = error instanceof Error ? error.message : "";
        setTone("alert");
        setMessage(publicAuthMessage(text, LINK_PROBLEM));
        setPhase("missing");
      });

    return () => {
      cancelled = true;
    };
  }, [configured]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseNewPassword({ password, confirm });

    if (!parsed.ok) {
      setTone("alert");
      setMessage(parsed.message);
      return;
    }

    const client = clientRef.current;

    if (!client) {
      setTone("alert");
      setMessage(OPEN_EMAIL);
      setPhase("missing");
      return;
    }

    setPending(true);

    try {
      const { error } = await client.auth.updateUser({ password: parsed.value });

      if (error) {
        setTone("alert");
        setMessage(publicAuthMessage(error.message, "We could not save that password. Try again."));
        return;
      }

      if (modeRef.current === "cookie") {
        router.push("/missions");
        router.refresh();
        return;
      }

      const { data } = await client.auth.getUser();
      const accountEmail = data.user?.email ?? "";
      await client.auth.signOut({ scope: "local" });
      setPassword("");
      setConfirm("");

      if (accountEmail) {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: accountEmail, password: parsed.value }),
        });
        const body = (await response.json().catch(() => null)) as {
          ok?: boolean;
          destination?: string;
          message?: string;
        } | null;

        if (body?.ok && body.destination) {
          router.push(body.destination);
          router.refresh();
          return;
        }

        if (response.status === 403 && body?.message) {
          setTone("alert");
          setMessage(body.message);
          setPhase("saved");
          return;
        }
      }

      setMessage(null);
      setPhase("saved");
    } catch {
      setTone("alert");
      setMessage("We could not save that password. Try again.");
    } finally {
      setPending(false);
    }
  }

  async function sendLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseResetIdentifier(email);

    if (!parsed.ok) {
      setTone("alert");
      setMessage(parsed.message);
      return;
    }

    setPending(true);

    try {
      const response = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.value }),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;

      if (!body) {
        setTone("alert");
        setMessage("We could not send the reset email. Try again.");
        return;
      }

      setTone(body.ok ? "status" : "alert");
      setMessage(body.message ?? "We could not send the reset email. Try again.");
    } catch {
      setTone("alert");
      setMessage("We could not send the reset email. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (phase === "checking") {
    return <p className="text-muted-strong">Checking your reset link…</p>;
  }

  if (phase === "saved") {
    return (
      <div className="flex flex-col gap-4">
        {message ? (
          <p className="text-danger" role="alert">
            {message}
          </p>
        ) : (
          <p role="status">Your password is updated. Log in with it.</p>
        )}
        <Link className="btn-primary btn-block" href="/login">
          Log in
        </Link>
      </div>
    );
  }

  if (phase === "missing") {
    return (
      <form className="flex flex-col gap-4" onSubmit={sendLink} noValidate>
        <p>{OPEN_EMAIL}</p>
        {message ? (
          <p className={tone === "status" ? "text-teal" : "text-danger"} role={tone === "status" ? "status" : "alert"}>
            {message}
          </p>
        ) : null}
        <label className="flex flex-col gap-1 font-semibold" htmlFor="reset-email">
          Email or username
          <input
            id="reset-email"
            className="field font-normal"
            name="email"
            autoComplete="username"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setMessage(null);
            }}
          />
        </label>
        <button className="btn-primary btn-block" type="submit" disabled={pending || !configured}>
          {pending ? "Sending…" : "Email me a reset link"}
        </button>
        <Link className="btn-secondary btn-block" href="/login">
          Back to log in
        </Link>
      </form>
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
      {message ? (
        <p className="text-danger" role="alert">
          {message}
        </p>
      ) : null}
      <div className="flex flex-col gap-1">
        <label className="font-semibold" htmlFor="new-password">
          New password
        </label>
        <div className="flex items-stretch gap-2">
          <input
            id="new-password"
            className="field font-normal"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            aria-describedby="new-password-help"
            onChange={(event) => {
              setPassword(event.target.value);
              setMessage(null);
            }}
          />
          <button
            type="button"
            className="btn-secondary shrink-0"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <p id="new-password-help" className="text-muted-strong font-normal">
          At least 8 characters.
        </p>
      </div>
      <label className="flex flex-col gap-1 font-semibold" htmlFor="confirm-password">
        Confirm password
        <input
          id="confirm-password"
          className="field font-normal"
          name="confirm"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => {
            setConfirm(event.target.value);
            setMessage(null);
          }}
        />
      </label>
      <button className="btn-primary btn-block" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
