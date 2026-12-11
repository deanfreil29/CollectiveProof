"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="card stack" style={{ margin: "2rem auto", maxWidth: "32rem" }}>
      <h1 className="page-title">This page could not load</h1>
      <p>A server error occurred. Reload to try again.</p>
      <button className="btn-primary" type="button" onClick={() => reset()}>
        Reload
      </button>
    </main>
  );
}
