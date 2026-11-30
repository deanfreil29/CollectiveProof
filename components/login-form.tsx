"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { parseLogin } from "@/lib/auth/validators";

export function LoginForm({
  nextPath = "",
  initialMessage = null,
}: {
  nextPath?: string;
  initialMessage?: string | null;
}) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(initialMessage);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseLogin({ identifier, password });

    if (!parsed.ok) {
      setMessage(parsed.message);
      return;
    }

    setPending(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.value, next: nextPath }),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        destination?: string;
      } | null;

      if (!body) {
        setMessage("Something went wrong. Try again.");
        return;
      }

      if (body.ok && body.destination) {
        router.push(body.destination);
        router.refresh();
        return;
      }

      setMessage(body.message ?? "Something went wrong. Try again.");
    } catch {
      setMessage("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-4"
      method="post"
      action="/api/auth/login"
      onSubmit={onSubmit}
      noValidate
    >
      {message ? (
        <p className="text-danger" role="alert">
          {message}
        </p>
      ) : null}
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
      <label className="flex flex-col gap-1 font-semibold" htmlFor="identifier">
        Email or username
        <input
          id="identifier"
          className="field font-normal"
          name="identifier"
          autoComplete="username"
          value={identifier}
          onChange={(event) => {
            setIdentifier(event.target.value);
            setMessage(null);
          }}
        />
      </label>
      <div className="flex flex-col gap-1">
        <label className="font-semibold" htmlFor="password">
          Password
        </label>
        <div className="flex items-stretch gap-2">
          <input
            id="password"
            className="field font-normal"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setMessage(null);
            }}
          />
          <button
            type="button"
            className="btn-secondary shrink-0"
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      <p className="text-right">
        <Link className="font-semibold text-teal underline" href="/reset-password">
          Forgot password?
        </Link>
      </p>
      <button className="btn-primary btn-block" type="submit" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
      <p className="text-center">
        Need an account?{" "}
        <Link className="font-semibold text-teal underline" href="/signup">
          Create one
        </Link>
      </p>
    </form>
  );
}
