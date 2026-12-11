"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ProofBoardPrivacyExplain } from "@/components/proof-board-privacy-explain";

export function LeaderboardOptOutField({
  checked,
  onChange,
  name,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  name?: string;
}) {
  return (
    <div className="leaderboard-opt-out">
      <label className="season-check privacy-check">
        <input
          type="checkbox"
          name={name}
          value="true"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>
          Keep me off the Proof Board <LeaderboardExplainLink />
        </span>
      </label>
    </div>
  );
}

function LeaderboardExplainLink() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
      <button
        type="button"
        className="technique-link"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          show();
        }}
      >
        (Explain)
      </button>
      {mounted
        ? createPortal(
            <dialog
              ref={dialogRef}
              className="meal-dialog privacy-dialog"
              aria-labelledby={titleId}
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  dialogRef.current?.close();
                }
              }}
            >
              <div className="history-head">
                <h2 id={titleId}>Keep me off the Proof Board</h2>
                <button type="button" className="history-close" onClick={() => dialogRef.current?.close()}>
                  Close
                </button>
              </div>
              <ProofBoardPrivacyExplain
                optOut="If you check this box, your username does not appear on that ranking. You can change this later in Settings."
              />
            </dialog>,
            document.body,
          )
        : null}
    </>
  );
}
