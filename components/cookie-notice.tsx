"use client";

import Link from "next/link";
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

  if (!open) {
    return null;
  }

  return (
    <aside className="cookie-notice" aria-label="Cookies">
      <p>
        Sign-in cookie. No ads. <Link href="/privacy">Privacy</Link>
      </p>
      <button
        type="button"
        className="btn-primary"
        onClick={() => {
          try {
            window.localStorage.setItem(STORAGE_KEY, "seen");
          } catch {
            // The notice can still close for this visit.
          }
          setOpen(false);
        }}
      >
        OK
      </button>
    </aside>
  );
}
