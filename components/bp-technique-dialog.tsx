"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

const steps = [
  "Choose a cuff that fits.",
  "Avoid caffeine, exercise, and smoking for 30 minutes.",
  "Sit quietly for 5 minutes.",
  "Support your arm at heart level.",
  "Take 2 readings, at least 1 minute apart.",
];

export function BpTechniqueButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function show() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>(".history-close")?.focus();
  }

  return (
    <>
      <button type="button" className="technique-link" onClick={show}>
        proper technique
      </button>
      {mounted
        ? createPortal(
            <dialog
              ref={dialogRef}
              className="meal-dialog technique-dialog"
              aria-labelledby={titleId}
              onClick={(event) => {
                if (event.target === event.currentTarget) dialogRef.current?.close();
              }}
            >
              <div className="history-head">
                <h2 id={titleId}>How to take your blood pressure</h2>
                <button type="button" className="history-close" onClick={() => dialogRef.current?.close()}>
                  Close
                </button>
              </div>
              <img
                src="/learn/04-get-a-home-blood-pressure-reading-you-can-trust.svg"
                alt=""
                width={700}
                height={683}
              />
              <ol>
                {steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </dialog>,
            document.body,
          )
        : null}
    </>
  );
}
