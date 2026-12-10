"use client";

import { useRouter } from "next/navigation";

export function LegalBack({ fallback }: { fallback: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      className="legal-back"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
          return;
        }

        router.push(fallback);
      }}
    >
      ← Back
    </button>
  );
}
