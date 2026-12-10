import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { AccountMenu } from "@/components/account-menu";
import { AppFrame } from "@/components/app-frame";
import { LegalBack } from "@/components/legal-back";
import { MedicalDisclaimer, SetupScreen, UnavailableScreen } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";

export const metadata: Metadata = {
  robots:
    process.env.NEXT_PUBLIC_APP_ENV === "live"
      ? { index: true, follow: true }
      : { index: false, follow: false },
};

export default async function LegalLayout({ children }: { children: ReactNode }) {
  const session = await getSessionState();

  if (session.status === "unconfigured") {
    return <SetupScreen missing={session.missing} />;
  }

  if (session.status === "unavailable") {
    return <UnavailableScreen message={session.message} />;
  }

  const inApp =
    session.status === "ready" &&
    !session.profile.suspended_at &&
    Boolean(session.profile.onboarding_completed_at);

  return (
    <AppFrame
      href={inApp ? "/missions" : "/"}
      trailing={
        session.status === "ready" ? (
          <AccountMenu
            username={session.profile.username}
            staff={session.profile.role === "admin" || session.profile.role === "moderator"}
          />
        ) : (
          <Link className="btn-secondary" href="/login">
            Log in
          </Link>
        )
      }
    >
      <div className="legal-shell">
        <LegalBack fallback={inApp ? "/missions" : "/"} />
        {children}
      </div>
      <MedicalDisclaimer />
    </AppFrame>
  );
}
