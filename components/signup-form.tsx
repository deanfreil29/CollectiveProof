"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { LeaderboardOptOutField } from "@/components/leaderboard-opt-out";
import { parseSignup, type SignupField } from "@/lib/auth/validators";

type FormState = {
  username: string;
  email: string;
  password: string;
  dateOfBirth: string;
  leaderboardOptOut: boolean;
};

const empty: FormState = {
  username: "",
  email: "",
  password: "",
  dateOfBirth: "",
  leaderboardOptOut: false,
};

function adultDateLimit() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 18);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function SignupForm({
  initialMessage = null,
  initialField,
}: {
  initialMessage?: string | null;
  initialField?: SignupField;
}) {
  const router = useRouter();
  const maxDate = useMemo(() => adultDateLimit(), []);
  const [values, setValues] = useState<FormState>(empty);
  const [showPassword, setShowPassword] = useState(false);
  const [field, setField] = useState<SignupField | undefined>(initialField);
  const [message, setMessage] = useState<string | null>(initialMessage);
  const [pending, setPending] = useState(false);

  function update(name: "username" | "email" | "password" | "dateOfBirth", value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setMessage(null);
    setField(undefined);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseSignup(values);

    if (!parsed.ok) {
      setField(parsed.field);
      setMessage(parsed.message);
      return;
    }

    setPending(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.value),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        field?: SignupField;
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

      setField(body.field);
      setMessage(body.message ?? "Something went wrong. Try again.");
    } catch {
      setMessage("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="stack"
      method="post"
      action="/api/auth/signup"
      onSubmit={onSubmit}
      noValidate
    >
      {message ? (
        <p className="text-danger" role="alert">
          {message}
        </p>
      ) : null}
      <label className="flex flex-col gap-1 font-semibold" htmlFor="username">
        Username
        <input
          id="username"
          className="field font-normal"
          name="username"
          autoComplete="username"
          value={values.username}
          aria-invalid={field === "username"}
          onChange={(event) => update("username", event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 font-semibold" htmlFor="email">
        Email
        <input
          id="email"
          className="field font-normal"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          aria-invalid={field === "email"}
          onChange={(event) => update("email", event.target.value)}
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
            autoComplete="new-password"
            value={values.password}
            aria-invalid={field === "password"}
            aria-describedby="password-help"
            onChange={(event) => update("password", event.target.value)}
          />
          <button
            type="button"
            className="btn-secondary shrink-0"
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <p id="password-help" className="text-muted-strong font-normal">
          At least 8 characters.
        </p>
      </div>
      <label className="flex flex-col gap-1 font-semibold" htmlFor="date-of-birth">
        Date of birth
        <input
          id="date-of-birth"
          className="field font-normal"
          name="dateOfBirth"
          type="date"
          autoComplete="bday"
          min="1900-01-01"
          max={maxDate}
          value={values.dateOfBirth}
          aria-invalid={field === "dateOfBirth"}
          aria-describedby="dob-help"
          onChange={(event) => update("dateOfBirth", event.target.value)}
        />
        <span id="dob-help" className="text-muted-strong font-normal">
          18+ only
        </span>
      </label>
      <LeaderboardOptOutField
        name="leaderboardOptOut"
        checked={values.leaderboardOptOut}
        onChange={(leaderboardOptOut) => {
          setValues((current) => ({ ...current, leaderboardOptOut }));
          setMessage(null);
          setField(undefined);
        }}
      />
      <p className="text-center font-normal text-muted-strong">
        By creating an account, you agree to the{" "}
        <Link className="font-semibold text-ink underline" href="/terms">
          Terms and medical disclaimer
        </Link>{" "}
        and the{" "}
        <Link className="font-semibold text-ink underline" href="/privacy">
          Privacy policy
        </Link>
        .
      </p>
      <button className="btn-primary btn-block" type="submit" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center">
        Already have an account?{" "}
        <Link className="font-semibold text-teal underline" href="/login">
          Log in
        </Link>
      </p>
    </form>
  );
}
