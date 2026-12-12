import type { ReactNode } from "react";

import { digitsOnly, lipidAmount } from "@/lib/reviews/medication";

export function OutcomeCompare({
  before,
  after,
}: {
  before: { label?: string; body: ReactNode };
  after: { label?: string; body: ReactNode };
}) {
  return (
    <div className="outcome-compare">
      <div>
        <p className="stat-label">{before.label ?? "Before"}</p>
        {before.body}
      </div>
      <div>
        <p className="stat-label">{after.label ?? "After"}</p>
        {after.body}
      </div>
    </div>
  );
}

export function BpPair({
  systolic,
  diastolic,
  onSystolic,
  onDiastolic,
  required = false,
  named,
}: {
  systolic: string;
  diastolic: string;
  onSystolic: (value: string) => void;
  onDiastolic: (value: string) => void;
  required?: boolean;
  named: string;
}) {
  return (
    <div className="bp-reading">
      <input
        type="text"
        className="field digit-field"
        inputMode="decimal"
        maxLength={3}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="next"
        aria-label={`${named} systolic`}
        value={systolic}
        onChange={(event) => onSystolic(digitsOnly(event.target.value))}
        required={required}
      />
      <span className="bp-slash" aria-hidden="true">
        /
      </span>
      <input
        type="text"
        className="field digit-field"
        inputMode="decimal"
        maxLength={3}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="done"
        aria-label={`${named} diastolic`}
        value={diastolic}
        onChange={(event) => onDiastolic(digitsOnly(event.target.value))}
        required={required}
      />
    </div>
  );
}

export function AmountField({
  value,
  onChange,
  required = false,
  label,
  decimal = false,
}: {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  label: string;
  decimal?: boolean;
}) {
  return (
    <input
      type="text"
      className="field digit-field digit-field-wide"
      inputMode="decimal"
      maxLength={decimal ? 6 : 3}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      enterKeyHint="next"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(decimal ? lipidAmount(event.target.value) : digitsOnly(event.target.value))}
      required={required}
    />
  );
}

export function MedToggle({
  id,
  question,
  note,
  value,
  onChange,
}: {
  id: string;
  question: string;
  note?: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="outcome-med">
      <p className="stat-label" id={id}>
        {question}
      </p>
      {note ? <p className="stat-note">{note}</p> : null}
      <div className="pill-row" role="group" aria-labelledby={id}>
        <button type="button" className="pill" aria-pressed={value === false} onClick={() => onChange(false)}>
          No
        </button>
        <button type="button" className="pill" aria-pressed={value === true} onClick={() => onChange(true)}>
          Yes
        </button>
      </div>
    </div>
  );
}
