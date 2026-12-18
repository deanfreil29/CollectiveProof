import Link from "next/link";
import type { ReactNode } from "react";

import { LogoutButton } from "@/components/logout-button";
import { SiteBar } from "@/components/site-bar";
import { LEGAL_ENTITY } from "@/lib/legal";

export function MedicalDisclaimer() {
  return (
    <footer className="disclaimer">
      <p>
        Content or community-posted information should not be used as personal medical advice. Always
        consult your doctor prior to making any lifestyle changes or medical decisions.
      </p>
      <nav className="disclaimer-links" aria-label="Policies">
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Medical Disclaimer</Link>
      </nav>
      <div className="disclaimer-identity">
        <span className="disclaimer-mark" aria-hidden="true">
          <svg width="28" height="16" viewBox="0 0 42 24">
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
        <p className="disclaimer-org">{LEGAL_ENTITY}</p>
        <p className="disclaimer-place">San Diego, CA</p>
      </div>
    </footer>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteBar />
      <main id="main" className="site flex flex-1 flex-col justify-center py-10">
        <div className="readable flex flex-col gap-4">{children}</div>
      </main>
    </div>
  );
}

export function SetupScreen({ missing }: { missing: string[] }) {
  return (
    <Frame>
      <h1 className="text-3xl font-extrabold leading-tight">Connect Supabase</h1>
      <p className="text-muted-strong">
        Paste the missing values into <span className="font-semibold text-ink">cp-app/.env.local</span>,
        then restart the app.
      </p>
      <ul className="card list-disc space-y-2 pl-8">
        {missing.map((name) => (
          <li key={name}>
            <code>{name}</code>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export function UnavailableScreen({ message }: { message: string }) {
  return (
    <Frame>
      <h1 className="text-3xl font-extrabold leading-tight">Finish database setup</h1>
      <p>{message}</p>
    </Frame>
  );
}

export function MissingProfile() {
  return (
    <Frame>
      <h1 className="text-3xl font-extrabold leading-tight">Account incomplete</h1>
      <p>We could not find a profile for this login. Log out and create the account again.</p>
      <LogoutButton />
    </Frame>
  );
}

export function SuspendedScreen() {
  return (
    <Frame>
      <h1 className="text-3xl font-extrabold leading-tight">Account suspended</h1>
      <p>This account cannot be used right now.</p>
      <LogoutButton />
    </Frame>
  );
}
