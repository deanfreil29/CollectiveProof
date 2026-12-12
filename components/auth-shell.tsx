import type { ReactNode } from "react";
import Link from "next/link";

import { LandingHeroPhoto, Photo } from "@/components/photo";

const DEFAULT_TAGLINE = "Lower your numbers, one challenge at a time.";

function BrandMark() {
  return (
    <span className="landing-brand-mark" aria-hidden="true">
      <Photo src="/logo.png?v=green" alt="" priority />
    </span>
  );
}

function PublicAuthFrame({
  brandAs: BrandTag = "h1",
  tagline = DEFAULT_TAGLINE,
  note,
  notice,
  trailing,
  lead,
  panel,
}: {
  brandAs?: "h1" | "p";
  tagline?: string;
  note?: string;
  notice?: string;
  trailing?: ReactNode;
  lead?: ReactNode;
  panel: ReactNode;
}) {
  return (
    <div className="landing">
      <div className="landing-hero" aria-hidden="true">
        <LandingHeroPhoto />
        <div className="landing-hero-veil" />
      </div>
      {trailing ? <div className="landing-trailing">{trailing}</div> : null}
      <main id="main" className="landing-main">
        <div className="landing-stage">
          <div className="landing-copy">
            <BrandTag className="landing-brand">
              <BrandMark />
              Collective Proof
            </BrandTag>
            {tagline ? <p className="landing-tagline">{tagline}</p> : null}
            {note ? <p className="landing-note">{note}</p> : null}
            {notice ? <p className="landing-notice">{notice}</p> : null}
          </div>
          {lead}
          <section className="landing-panel">{panel}</section>
          <nav className="landing-legal" aria-label="Policies">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Medical Disclaimer</Link>
          </nav>
        </div>
      </main>
    </div>
  );
}

export function Landing({ notice }: { notice?: string }) {
  return (
    <PublicAuthFrame
      brandAs="h1"
      note="For adults working on blood pressure and cholesterol."
      notice={notice}
      lead={
        <section className="landing-panel landing-preview" aria-label="Preview">
          <Link className="btn-primary btn-block landing-cta" href="/missions">
            Preview Mode - No Login Needed
          </Link>
        </section>
      }
      panel={
        <div className="landing-panel-inner">
          <div className="landing-actions">
            <Link className="btn-primary btn-block landing-cta" href="/start">
              Get Started - 100% Free
            </Link>
            <Link className="btn-secondary btn-block landing-cta" href="/login">
              Log In
            </Link>
          </div>
        </div>
      }
    />
  );
}

export function AuthShell({
  title,
  tagline = DEFAULT_TAGLINE,
  notice,
  trailing,
  back,
  children,
}: {
  title?: string;
  tagline?: string;
  notice?: string;
  trailing?: ReactNode;
  back?: boolean;
  children: ReactNode;
}) {
  return (
    <PublicAuthFrame
      brandAs="p"
      tagline={tagline}
      notice={notice}
      trailing={
        back ? (
          <>
            <Link className="btn-secondary landing-back" href="/">
              Back
            </Link>
            {trailing}
          </>
        ) : (
          trailing
        )
      }
      panel={
        <div className="landing-panel-inner">
          {title ? <h1 className="landing-panel-title">{title}</h1> : null}
          {children}
        </div>
      }
    />
  );
}
