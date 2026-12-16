import type { ReactNode } from "react";
import Link from "next/link";
import { Fraunces } from "next/font/google";

import { LandingHeroPhoto, Photo } from "@/components/photo";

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
              Get Started - Free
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
              Take on science-backed challenges. Track your blood pressure and cholesterol.
              Discover what&apos;s working for people like you.
            </p>
            {notice ? <p className="splash-notice">{notice}</p> : null}
            <div className="splash-ctas">
              <Link className="splash-preview-app" href="/missions">
                Explore without signing up
                <StartArrowIcon />
              </Link>
            </div>
          </div>
          <SplashDashboard />
        </main>
        <SplashLegal />
      </div>
    </div>
  );
}

const splashDemoCards = [
  {
    slug: "psyllium-10g-a-day",
    name: "Psyllium Husk",
    day: 6,
    percent: 20,
    action: "Log psyllium",
    done: false,
  },
  {
    slug: "30-minute-daily-walk",
    name: "30-Minute Daily Walk",
    day: 8,
    percent: 27,
    action: "Log walk",
    done: false,
  },
  {
    slug: "oats-every-morning",
    name: "Eat More Oats",
    day: 12,
    percent: 40,
    action: "Done today",
    done: true,
  },
  {
    slug: "handful-of-nuts-daily",
    name: "Eat More Nuts",
    day: 15,
    percent: 50,
    action: "Done today",
    done: true,
  },
] as const;

function SplashDashboard() {
  return (
    <div className="splash-demo" aria-hidden="true">
      <div className="splash-demo-bp">
        <span className="splash-demo-heart">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path
              d="M12 19s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M7.2 12h2.1l1.1-2.4 1.6 4.8 1.2-2.4H16.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="splash-demo-bp-copy">
          <span className="splash-demo-bp-label">Blood pressure</span>
          <span className="splash-demo-bp-value">
            123/78 <small>mmHg</small>
          </span>
          <span className="splash-demo-bp-note">7-day average</span>
        </span>
        <span className="splash-demo-spark-wrap">
          <SplashSparkline />
        </span>
      </div>
      <div className="splash-demo-grid">
        {splashDemoCards.map((card) => (
          <article className="splash-demo-card" key={card.slug}>
            <span className="splash-demo-card-art">
              <Photo src={`/challenges/${card.slug}.jpg`} alt="" priority />
            </span>
            <span className="splash-demo-card-body">
              <span className="splash-demo-card-name">{card.name}</span>
              <span className="splash-demo-card-meta">
                <span>Day {card.day} of 30</span>
                <span>{card.percent}%</span>
              </span>
              <span className="splash-demo-card-bar">
                <span style={{ width: `${card.percent}%` }} />
              </span>
              <span className={card.done ? "splash-demo-card-done" : "splash-demo-card-log"}>
                {card.done ? <DoneCheckIcon /> : null}
                {card.action}
              </span>
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}

function SplashSparkline() {
  return (
    <svg className="splash-demo-spark" viewBox="0 0 148 56" preserveAspectRatio="none">
      <defs>
        <linearGradient id="splashSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4caf6a" stopOpacity="0.38" />
          <stop offset="1" stopColor="#4caf6a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M8 12C26 14 36 10 48 20C60 30 72 26 86 34C102 42 118 38 140 44L140 56H8Z"
        fill="url(#splashSparkFill)"
      />
      <path
        d="M8 12C26 14 36 10 48 20C60 30 72 26 86 34C102 42 118 38 140 44"
        fill="none"
        stroke="#3d9a5a"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="140" cy="44" r="4.2" fill="#3d9a5a" />
    </svg>
  );
}

function DoneCheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24">
      <path
        d="M5 12.5 9.2 17 19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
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
