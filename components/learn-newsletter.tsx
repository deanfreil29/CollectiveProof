"use client";

import { useState, type FormEvent } from "react";

import { parseEmail } from "@/lib/auth/email";

export function LearnNewsletter({
  source,
  title = "Get Learn updates",
  lede = "Leave your email if you want occasional new guides. We will not share it.",
  thanks = "Thanks. We saved that email for Learn updates.",
}: {
  source: string;
  title?: string;
  lede?: string;
  thanks?: string;
}) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending || done) {
      return;
    }

    const parsed = parseEmail(email);

    if (!parsed.ok) {
      setMessage(parsed.message);
      return;
    }

    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.value, source }),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;

      if (!body?.ok) {
        setMessage(body?.message || "Something went wrong. Try again.");
        return;
      }

      setDone(true);
      setEmail("");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card stack learn-newsletter" aria-labelledby="learn-newsletter-title">
      <h2 id="learn-newsletter-title">{title}</h2>
      <p>{lede}</p>
      {done ? (
        <p>{thanks}</p>
      ) : (
        <form className="learn-newsletter-form" onSubmit={(event) => void onSubmit(event)}>
          <label className="learn-newsletter-label">
            <span className="sr-only">Email</span>
            <input
              className="field"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setMessage(null);
              }}
              placeholder="you@example.com"
              required
            />
          </label>
          <button className="btn-primary" type="submit" disabled={pending}>
            {pending ? "Saving…" : "Subscribe"}
          </button>
        </form>
      )}
      {message ? <p className="form-error">{message}</p> : null}
    </section>
  );
}
