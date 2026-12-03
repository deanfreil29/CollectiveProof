"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { validateSeasonDraft, type SeasonDraftInput } from "@/lib/seasons/rules";

const empty: SeasonDraftInput = {
  slug: "",
  name: "",
  registrationOpens: "",
  startsOn: "",
  endsOn: "",
  ldlFinishWindowStart: "",
  ldlFinishWindowEnd: "",
  officialResultsOn: "",
};

export function SeasonAdminForm() {
  const router = useRouter();
  const [values, setValues] = useState<SeasonDraftInput>(empty);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function setField(key: keyof SeasonDraftInput, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problem = validateSeasonDraft(values);

    if (problem) {
      setMessage(problem);
      return;
    }

    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/admin/seasons", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setValues(empty);
      setMessage(`Saved ${values.name.trim()}.`);
      router.refresh();
    } catch {
      setMessage("Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={(event) => void submit(event)}>
      <h2>Add a season by hand</h2>
      <p>Quarters are created automatically. Use this only for a season that is not already on the list. It does not change a season that is already saved.</p>
      <label>
        Slug
        <input className="field font-normal" value={values.slug} autoComplete="off" onChange={(event) => setField("slug", event.target.value)} />
      </label>
      <label>
        Name
        <input className="field font-normal" value={values.name} autoComplete="off" onChange={(event) => setField("name", event.target.value)} />
      </label>
      <DateField label="Registration opens" value={values.registrationOpens} onChange={(value) => setField("registrationOpens", value)} />
      <DateField label="Starts" value={values.startsOn} onChange={(value) => setField("startsOn", value)} />
      <DateField label="Ends" value={values.endsOn} onChange={(value) => setField("endsOn", value)} />
      <DateField
        label="LDL finish window starts"
        value={values.ldlFinishWindowStart}
        onChange={(value) => setField("ldlFinishWindowStart", value)}
      />
      <DateField
        label="LDL finish window ends"
        value={values.ldlFinishWindowEnd}
        onChange={(value) => setField("ldlFinishWindowEnd", value)}
      />
      <DateField
        label="Official results"
        value={values.officialResultsOn}
        onChange={(value) => setField("officialResultsOn", value)}
      />
      <p>The end date is after the start. Registration opens before the start. The LDL finish window includes the end date. Official results come after that window.</p>
      <button className="btn-primary btn-block" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Create season"}
      </button>
      {message ? <p role="status">{message}</p> : null}
    </form>
  );
}

function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label>
      {label}
      <input className="field font-normal" type="date" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
