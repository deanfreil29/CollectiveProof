import type { ReactNode } from "react";
import Link from "next/link";

import { SiteBar } from "@/components/site-bar";

export function Landing({ notice }: { notice?: string }) {
  return (
    <div className="landing">
      <SiteBar trailing={<Link className="btn-secondary" href="/login">Log in</Link>} />
      <main id="main" className="landing-main">
        <div className="landing-copy">
          <h1>Collective Proof</h1>
          <p className="landing-tagline">Lower your numbers, one challenge at a time.</p>
          <p className="landing-note">For adults working on blood pressure and cholesterol.</p>
        </div>
        <section className="landing-card" aria-labelledby="landing-account">
          {notice ? <p className="landing-notice">{notice}</p> : null}
          <div className="landing-card-copy">
            <h2 id="landing-account">Your account</h2>
            <p>Create an account, or log in if you already have one.</p>
          </div>
          <div className="landing-actions">
            <Link className="btn-primary btn-block" href="/signup">
              Create account
            </Link>
            <Link className="btn-secondary btn-block" href="/login">
              Log in
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export function AuthShell({
  title,
  tagline,
  notice,
  trailing,
  children,
}: {
  title?: string;
  tagline?: string;
  notice?: string;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteBar trailing={trailing} />
      <main id="main" className="site auth-main">
        <div className="auth-copy">
          <p className="text-4xl font-extrabold leading-tight text-teal">Collective Proof</p>
          {tagline ? <p className="text-xl text-muted-strong">{tagline}</p> : null}
        </div>
        <div className="form-card">
          {notice ? <p className="text-muted-strong">{notice}</p> : null}
          {title ? <h1 className="text-2xl font-extrabold leading-tight">{title}</h1> : null}
          {children}
        </div>
      </main>
    </div>
  );
}
