"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { CheckIcon, DropletIcon, HeartIcon } from "@/components/icons";
import { MedicalDisclaimer } from "@/components/status-screens";

type Focus = "blood_pressure" | "cholesterol" | "both";
type Unit = "mg_dl" | "mmol_l";
type Phase = "form" | "confirm" | "alerts";

type RedFlag = { code: string; message: string };

const focuses: { id: Focus; label: string; icon: "heart" | "drop" | "both" }[] = [
  { id: "blood_pressure", label: "Blood pressure", icon: "heart" },
  { id: "cholesterol", label: "Cholesterol", icon: "drop" },
  { id: "both", label: "Both", icon: "both" },
];

function todayIso() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function localNoonIso(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0).toISOString();
}

function parseNumber(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const number = Number(trimmed);
  return Number.isFinite(number) ? number : undefined;
}

export function OnboardingForm() {
  const router = useRouter();
  const [focus, setFocus] = useState<Focus | null>(null);
  const [showNumbers, setShowNumbers] = useState(false);
  const [unit, setUnit] = useState<Unit>("mg_dl");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [ldl, setLdl] = useState("");
  const [hdl, setHdl] = useState("");
  const [triglycerides, setTriglycerides] = useState("");
  const [totalCholesterol, setTotalCholesterol] = useState("");
  const [apob, setApob] = useState("");
  const [measuredDate, setMeasuredDate] = useState("");
  const [phase, setPhase] = useState<Phase>("form");
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [redFlags, setRedFlags] = useState<RedFlag[]>([]);
  const [pending, setPending] = useState(false);

  const wantsPressure = focus === "blood_pressure" || focus === "both";
  const wantsCholesterol = focus === "cholesterol" || focus === "both";

  function readingsFromForm(): { error?: string; readings: Record<string, unknown>[] } {
    const readings: Record<string, unknown>[] = [];
    const measuredAt =
      measuredDate && measuredDate < todayIso() ? localNoonIso(measuredDate) : undefined;

    if (wantsPressure) {
      const top = parseNumber(systolic);
      const bottom = parseNumber(diastolic);

      if (top === undefined || bottom === undefined) {
        return { error: "Enter a number for each reading.", readings: [] };
      }

      if ((top === null) !== (bottom === null)) {
        return { error: "Enter both the top and bottom blood pressure numbers.", readings: [] };
      }

      if (top !== null && bottom !== null) {
        readings.push({ metric: "systolic", value: top, unit: "mmhg", measured_at: measuredAt });
        readings.push({ metric: "diastolic", value: bottom, unit: "mmhg", measured_at: measuredAt });
      }
    }

    if (wantsCholesterol) {
      const lipids = [
        ["ldl", ldl, unit],
        ["hdl", hdl, unit],
        ["triglycerides", triglycerides, unit],
        ["total_cholesterol", totalCholesterol, unit],
        ["apob", apob, "mg_dl"],
      ] as const;

      for (const [metric, raw, readingUnit] of lipids) {
        const value = parseNumber(raw);

        if (value === undefined) {
          return { error: "Enter a number for each reading.", readings: [] };
        }

        if (value !== null) {
          readings.push({ metric, value, unit: readingUnit, measured_at: measuredAt });
        }
      }
    }

    return { readings };
  }

  async function submit(confirmUnusual: boolean) {
    if (!focus) {
      setMessage("Choose blood pressure, cholesterol, or both.");
      return;
    }

    const built = readingsFromForm();

    if (built.error) {
      setMessage(built.error);
      setErrors([]);
      return;
    }

    setPending(true);
    setMessage(null);
    setErrors([]);

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          focus,
          unit,
          confirmUnusual,
          readings: built.readings,
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        code?: string;
        message?: string;
        errors?: string[];
        warnings?: string[];
        redFlags?: RedFlag[];
      } | null;

      if (!body) {
        setMessage("Something went wrong. Try again.");
        setPhase("form");
        return;
      }

      if (body.ok) {
        if (body.redFlags && body.redFlags.length > 0) {
          setRedFlags(body.redFlags);
          setPhase("alerts");
          return;
        }

        router.push("/missions/get-started");
        router.refresh();
        return;
      }

      if (body.code === "already_onboarded") {
        router.push("/missions/get-started");
        router.refresh();
        return;
      }

      if (body.code === "needs_confirmation") {
        setWarnings(body.warnings ?? []);
        setPhase("confirm");
        return;
      }

      setErrors(body.errors ?? []);
      setMessage(body.message ?? (body.errors?.length ? null : "Something went wrong. Try again."));
      setPhase("form");
    } catch {
      setMessage("Something went wrong. Try again.");
      setPhase("form");
    } finally {
      setPending(false);
    }
  }

  function continueToMissions() {
    router.push("/missions/get-started");
    router.refresh();
  }

  if (phase === "alerts") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-extrabold leading-tight">Check this reading</h1>
        <div className="flex flex-col gap-3" role="alert">
          {redFlags.map((flag) => (
            <p key={flag.code} className="alert-flag">
              {flag.message}
            </p>
          ))}
        </div>
        <button type="button" className="btn-primary btn-block" onClick={continueToMissions}>
          Continue
        </button>
        <MedicalDisclaimer />
      </div>
    );
  }

  if (phase === "confirm") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-extrabold leading-tight">Are you sure?</h1>
        <ul className="card flex list-disc flex-col gap-2 pl-8">
          {warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
        <button
          type="button"
          className="btn-primary btn-block"
          disabled={pending}
          onClick={() => submit(true)}
        >
          {pending ? "Saving…" : "Yes, save these numbers"}
        </button>
        <button
          type="button"
          className="btn-secondary btn-block"
          onClick={() => setPhase("form")}
        >
          Go back and edit
        </button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(false);
      }}
    >
      <h1 id="focus-heading" className="text-3xl font-extrabold leading-tight">
        What do you want to lower?
      </h1>
      {message ? (
        <p className="text-danger" role="alert">
          {message}
        </p>
      ) : null}
      {errors.length > 0 ? (
        <ul className="text-danger flex list-disc flex-col gap-1 pl-5" role="alert">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-col gap-3">
        {focuses.map((option) => {
          const selected = focus === option.id;

          return (
            <button
              key={option.id}
              type="button"
              className="choice"
              aria-pressed={selected}
              onClick={() => {
                setFocus(option.id);
                setMessage(null);
              }}
            >
              <span className="text-teal">
                {option.icon === "heart" ? <HeartIcon /> : null}
                {option.icon === "drop" ? <DropletIcon /> : null}
                {option.icon === "both" ? (
                  <span className="flex items-center gap-1">
                    <HeartIcon />
                    <DropletIcon />
                  </span>
                ) : null}
              </span>
              <span className="flex-1">{option.label}</span>
              {selected ? (
                <span className="text-teal">
                  <CheckIcon />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="min-h-11 self-start font-semibold text-teal underline"
        aria-expanded={showNumbers}
        onClick={() => setShowNumbers((current) => !current)}
      >
        {showNumbers ? "Hide starting numbers" : "Add your starting numbers (optional)"}
      </button>
      {showNumbers ? (
        <div className="card flex flex-col gap-4">
          <p className="text-muted-strong">
            Your numbers stay on your account. Only you can see them.
          </p>
          {wantsPressure ? (
            <fieldset className="flex flex-col gap-3">
              <legend className="font-semibold">Blood pressure</legend>
              <label className="flex flex-col gap-1" htmlFor="systolic">
                Systolic (top number)
                <input
                  id="systolic"
                  className="field"
                  inputMode="decimal"
                  autoComplete="off"
                  value={systolic}
                  onChange={(event) => setSystolic(event.target.value)}
                />
              </label>
              <label className="flex flex-col gap-1" htmlFor="diastolic">
                Diastolic (bottom number)
                <input
                  id="diastolic"
                  className="field"
                  inputMode="decimal"
                  autoComplete="off"
                  value={diastolic}
                  onChange={(event) => setDiastolic(event.target.value)}
                />
              </label>
              <p className="text-muted-strong">mmHg</p>
            </fieldset>
          ) : null}
          {wantsCholesterol ? (
            <fieldset className="flex flex-col gap-3">
              <legend className="font-semibold">Cholesterol</legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  className={unit === "mg_dl" ? "btn-primary" : "btn-secondary"}
                  aria-pressed={unit === "mg_dl"}
                  onClick={() => setUnit("mg_dl")}
                >
                  mg/dL
                </button>
                <button
                  type="button"
                  className={unit === "mmol_l" ? "btn-primary" : "btn-secondary"}
                  aria-pressed={unit === "mmol_l"}
                  onClick={() => setUnit("mmol_l")}
                >
                  mmol/L
                </button>
              </div>
              <NumberField id="ldl" label="LDL" value={ldl} onChange={setLdl} />
              <NumberField id="hdl" label="HDL" value={hdl} onChange={setHdl} />
              <NumberField
                id="triglycerides"
                label="Triglycerides"
                value={triglycerides}
                onChange={setTriglycerides}
              />
              <NumberField
                id="total-cholesterol"
                label="Total cholesterol"
                value={totalCholesterol}
                onChange={setTotalCholesterol}
              />
              <NumberField id="apob" label="ApoB (mg/dL)" value={apob} onChange={setApob} />
              <p className="text-muted-strong">Leave any of these blank.</p>
            </fieldset>
          ) : null}
          {!focus ? <p className="text-muted-strong">Choose a focus first.</p> : null}
          <label className="flex flex-col gap-1" htmlFor="measured-date">
            When were these measured?
            <input
              id="measured-date"
              className="field"
              type="date"
              max={todayIso()}
              min="1900-01-01"
              value={measuredDate}
              onChange={(event) => setMeasuredDate(event.target.value)}
            />
            <span className="text-muted-strong">Leave this blank to use today.</span>
          </label>
        </div>
      ) : null}
      <button className="btn-primary btn-block" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Choose your first challenge"}
      </button>
      <MedicalDisclaimer />
    </form>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1" htmlFor={id}>
      {label}
      <input
        id={id}
        className="field"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
