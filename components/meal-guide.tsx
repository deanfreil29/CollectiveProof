"use client";

import { useId, useRef } from "react";

import type { MealGuide } from "@/lib/missions/meal-guides";

export function MealGuideButton({ guide }: { guide: MealGuide }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  function show() {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>(".history-close")?.focus();
  }

  return (
    <>
      <button type="button" className="meal-guide-launch" onClick={show}>
        Shopping list and sample meals
      </button>
      <dialog
        ref={dialogRef}
        className="meal-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close();
          }
        }}
      >
        <div className="history-head">
          <h2 id={titleId}>Shopping list and sample meals</h2>
          <button type="button" className="history-close" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
        </div>
        <h3>Shopping list</h3>
        <ul>
          {guide.shopping.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h3>Suggested meals</h3>
        <ul>
          {guide.meals.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
