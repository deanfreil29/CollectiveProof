"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <main className="card stack" style={{ margin: "2rem auto", maxWidth: "32rem" }}>
          <h1>This page could not load</h1>
          <p>A server error occurred. Reload to try again.</p>
          <button type="button" onClick={() => reset()}>
            Reload
          </button>
        </main>
      </body>
    </html>
  );
}
