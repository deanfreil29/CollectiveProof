import Link from "next/link";

export function AccountGate({
  title = "Log in to continue",
  detail = "Check-in, reading logs, skips, and other saved actions need an account.",
  next,
  heading = "h1",
}: {
  title?: string;
  detail?: string;
  next?: string;
  heading?: "h1" | "h2";
}) {
  const login = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  const Title = heading;

  return (
    <section className="card stack">
      <Title className={heading === "h1" ? "page-title" : undefined}>{title}</Title>
      <p>{detail}</p>
      <Link className="btn-primary btn-block" href={login}>
        Log in
      </Link>
      <Link className="btn-secondary btn-block" href="/signup">
        Create account
      </Link>
    </section>
  );
}
