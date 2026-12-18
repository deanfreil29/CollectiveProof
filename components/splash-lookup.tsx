"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { BP_MAX, BP_MIN, isBpValue } from "@/lib/bp/evidence";
import { LDL_MAX, LDL_MIN, isLdlValue } from "@/lib/ldl/evidence";

function parseWhole(raw: string) {
  const trimmed = raw.trim();

  if (!trimmed) {
    return null;
  }

  const value = Math.round(Number(trimmed));
  return Number.isFinite(value) ? value : null;
}

export function SplashLookup() {
  const router = useRouter();
  const [ldl, setLdl] = useState("");
  const [sbp, setSbp] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ldlValue = parseWhole(ldl);
    const sbpValue = parseWhole(sbp);

    if (ldlValue != null && isLdlValue(ldlValue)) {
      router.push(`/ldl/${ldlValue}`);
      return;
    }

    if (sbpValue != null && isBpValue(sbpValue)) {
      router.push(`/bp/${sbpValue}`);
      return;
    }

    if (ldl.trim() && (ldlValue == null || !isLdlValue(ldlValue))) {
      setMessage(`LDL on this page is a whole number from ${LDL_MIN} to ${LDL_MAX}.`);
      return;
    }

    if (sbp.trim() && (sbpValue == null || !isBpValue(sbpValue))) {
      setMessage(`Top number on this page is a whole number from ${BP_MIN} to ${BP_MAX}.`);
      return;
    }

    setMessage("Enter an LDL or a blood-pressure top number.");
  }

  return (
    <form className="splash-lookup" onSubmit={onSubmit} aria-labelledby="splash-lookup-title">
      <h2 id="splash-lookup-title">Look up a number</h2>
      <div className="splash-lookup-row">
        <label>
          LDL
          <span>
            <input
              className="field"
              inputMode="numeric"
              autoComplete="off"
              name="ldl"
              value={ldl}
              onChange={(event) => {
                setLdl(event.target.value);
                setMessage(null);
              }}
            />
            <span>mg/dL</span>
          </span>
        </label>
        <label>
          BP top number
          <span>
            <input
              className="field"
              inputMode="numeric"
              autoComplete="off"
              name="sbp"
              value={sbp}
              onChange={(event) => {
                setSbp(event.target.value);
                setMessage(null);
              }}
            />
            <span>mmHg</span>
          </span>
        </label>
        <button className="btn-primary" type="submit">
          See what it means
        </button>
      </div>
      {message ? <p className="splash-lookup-error">{message}</p> : null}
    </form>
  );
}
