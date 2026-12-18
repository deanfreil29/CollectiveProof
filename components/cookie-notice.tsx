"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "cp-cookie-notice";

export function CookieNotice() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      setOpen(window.localStorage.getItem(STORAGE_KEY) !== "seen");
    } catch {
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle("has-cookie-notice", open);
    return () => document.body.classList.remove("has-cookie-notice");
  }, [open]);

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "seen");
    } catch {
      // The notice can still close for this visit.
    }
    setOpen(false);
  }

  if (!open) {
    return null;
  }

  return (
    <aside className="cookie-notice" aria-label="Cookies and tracking">
      <button type="button" className="cookie-notice-close" aria-label="Dismiss cookie notice" onClick={dismiss}>
        <CloseIcon />
      </button>
      <div className="cookie-notice-copy">
        <p className="cookie-notice-kicker">Cookies and tracking</p>
        <p>
          We use a sign-in cookie to keep you logged in. We do not run ads, and we do not track you
          across other sites.
        </p>
      </div>
    </aside>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path
        d="M2 2l10 10M12 2 2 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
