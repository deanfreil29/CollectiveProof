import type { ReactNode } from "react";
import Link from "next/link";
import { Fraunces } from "next/font/google";

import { LandingHeroPhoto, Photo } from "@/components/photo";
import { SplashLookup } from "@/components/splash-lookup";
import { SplashSampleChallenge } from "@/components/splash-sample";

const splashSerif = Fraunces({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  weight: ["500", "600", "700"],
});

const DEFAULT_TAGLINE = "Lower your numbers, one challenge at a time.";

function BrandMark() {
  return (
    <span className="landing-brand-mark" aria-hidden="true">
      <Photo src="/logo.png?v=green" alt="" priority />
    </span>
  );
}

function SplashHeader() {
  return (
    <header className="splash-bar">
      <div className="splash-bar-inner">
        <Link className="splash-brand" href="/">
          <BrandMark />
          Collective Proof
        </Link>
        <nav className="splash-end" aria-label="Account">
          <Link className="splash-login" href="/login">
            Log in
          </Link>
          <Link className="splash-start" href="/start">
              Get Started
          </Link>
        </nav>
      </div>
    </header>
  );
}

function SplashLegal() {
  return (
    <nav className="splash-legal" aria-label="Policies">
      <Link href="/privacy">Privacy Policy</Link>
      <Link href="/terms">Medical Disclaimer</Link>
    </nav>
  );
}

export function Landing({ notice }: { notice?: string }) {
  return (
    <div className="splash">
      <SplashHeader />
      <div className="splash-stage">
        <LandingHeroPhoto className="splash-hero-photo" />
        <div className="splash-hero-veil" />
        <main id="main" className="splash-main">
          <div className="splash-copy">
            <h1 className={`splash-headline ${splashSerif.className}`}>
              <span>Small habits.</span>
              <em>Real progress.</em>
            </h1>
            <p className="splash-lead">
              Try a science-backed challenge. Track your blood pressure and cholesterol.
              See what&apos;s working for others.
            </p>
            {notice ? <p className="splash-notice">{notice}</p> : null}
            <SplashLookup />
            <div className="splash-ctas">
              <Link className="splash-preview-app" href="/missions">
                Explore without signing up
                <StartArrowIcon />
              </Link>
            </div>
          </div>
        </main>
        <SplashSampleChallenge />
        <SplashLegal />
      </div>
    </div>
  );
}

function StartArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 12h13M13 6l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AuthShell({
  title,
  tagline = DEFAULT_TAGLINE,
  notice,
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
    <div className="splash">
      <SplashHeader />
      <div className="splash-stage">
        <LandingHeroPhoto className="splash-hero-photo" />
        <div className="splash-hero-veil" />
        <main id="main" className="splash-main splash-main-auth">
          <div className="splash-copy">
            {title ? (
              <h1 className={`splash-headline splash-headline-auth ${splashSerif.className}`}>
                {title}
              </h1>
            ) : null}
            {tagline ? <p className="splash-lead">{tagline}</p> : null}
            {notice ? <p className="splash-notice">{notice}</p> : null}
          </div>
          <section className="splash-auth-panel">{children}</section>
        </main>
        <SplashLegal />
      </div>
    </div>
  );
}
