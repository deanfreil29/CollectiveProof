"use client";

import { useId, useRef, useState } from "react";

import { ReadingForm, type ShareChallenge } from "@/components/reading-form";

export function LogReadingButton({
  condition,
  unitPreference,
  challenges,
  label = "+ Log reading",
  title = "Log reading",
  detail,
  buttonClass = "btn-primary",
  confirmCopy,
}: {
  condition: "blood_pressure" | "cholesterol";
  unitPreference: "mg_dl" | "mmol_l";
  challenges: ShareChallenge[];
  label?: string;
  title?: string;
  detail?: string;
  buttonClass?: string;
  confirmCopy?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [formKey, setFormKey] = useState(0);

  function show() {
    setFormKey((key) => key + 1);
    dialogRef.current?.showModal();
    dialogRef.current?.querySelector<HTMLButtonElement>(".history-close")?.focus();
  }

  function hide() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button type="button" className={buttonClass} onClick={show}>
        {label}
      </button>
      <dialog
        ref={dialogRef}
        className="update-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            hide();
          }
        }}
      >
        <div className="history-head">
          <div>
            <h2 id={titleId}>{title}</h2>
            {detail ? <p className="log-dialog-detail">{detail}</p> : null}
          </div>
          <button type="button" className="history-close" onClick={hide}>
            Close
          </button>
        </div>
        <ReadingForm
          key={`${condition}-${formKey}`}
          challenges={challenges}
          unitPreference={unitPreference}
          initialMode={condition}
          embedded
          showHeading={false}
          successCopy={confirmCopy}
        />
      </dialog>
    </>
  );
}
