"use client";

import { useId, useRef, useState, type RefObject } from "react";

import { ReadingHistoryPanel } from "@/components/reading-history";
import { ReadingForm, type ShareChallenge } from "@/components/reading-form";
import type { HistoryReading } from "@/lib/readings/history";

export function LogReadingButton({
  condition,
  unitPreference,
  challenges,
  readings,
  buttonRef,
  label = "+ Add reading",
  title = "Add reading",
  detail,
  buttonClass = "btn-primary",
  confirmCopy,
  keepPrivateDefault = false,
}: {
  condition: "blood_pressure" | "cholesterol";
  unitPreference: "mg_dl" | "mmol_l";
  challenges: ShareChallenge[];
  readings?: HistoryReading[];
  buttonRef?: RefObject<HTMLButtonElement | null>;
  label?: string;
  title?: string;
  detail?: string;
  buttonClass?: string;
  confirmCopy?: string;
  keepPrivateDefault?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [formKey, setFormKey] = useState(0);
  const [shown, setShown] = useState(condition);

  function show() {
    setShown(condition);
    setFormKey((key) => key + 1);
    dialogRef.current?.showModal();
    dialogRef.current?.querySelector<HTMLButtonElement>(".history-close")?.focus();
  }

  function hide() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button ref={buttonRef} type="button" className={buttonClass} onClick={show}>
        {label}
      </button>
      <dialog
        ref={dialogRef}
        className={readings ? "update-dialog log-history-dialog" : "update-dialog"}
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
          keepPrivateDefault={keepPrivateDefault}
          onModeChange={setShown}
        />
        {readings ? <ReadingHistoryPanel condition={shown} readings={readings} /> : null}
      </dialog>
    </>
  );
}
