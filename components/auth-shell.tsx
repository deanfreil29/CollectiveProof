import type { ReactNode } from "react";
import Link from "next/link";

const DEFAULT_TAGLINE = "Lower your numbers, one challenge at a time.";

function BrandMark() {
  return (
    <span className="landing-brand-mark" aria-hidden="true">
      <svg width="48" height="28" viewBox="0 0 42 24">
        <ellipse
          cx="15"
          cy="12"
          rx="9"
          ry="8.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <ellipse
          cx="27"
          cy="12"
          rx="9"
          ry="8.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      </svg>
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
        <div className="landing-hero-photo" />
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
          <div className="landing-panel-inner">
            <Link className="btn-primary btn-block landing-cta" href="/missions?view=find">
              Preview Only - No Login Needed
            </Link>
          </div>
        </section>
      }
      panel={
        <div className="landing-panel-inner">
          <div className="landing-actions">
            <Link className="btn-primary btn-block landing-cta" href="/signup">
              Create account
            </Link>
            <Link className="btn-secondary btn-block landing-cta" href="/login">
              Log in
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
  children,
}: {
  title?: string;
  tagline?: string;
  notice?: string;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PublicAuthFrame
      brandAs="p"
      tagline={tagline}
      notice={notice}
      trailing={trailing}
      panel={
        <div className="landing-panel-inner">
          {title ? <h1 className="landing-panel-title">{title}</h1> : null}
          {children}
        </div>
      }
    />
  );
}
