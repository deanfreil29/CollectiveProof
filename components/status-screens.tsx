import type { ReactNode } from "react";

import { LogoutButton } from "@/components/logout-button";
import { SiteBar } from "@/components/site-bar";

export function MedicalDisclaimer() {
  return <p className="disclaimer">Not medical advice. Keep taking prescribed meds.</p>;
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
