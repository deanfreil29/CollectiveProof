import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AccountMenu } from "@/components/account-menu";
import { AppFrame } from "@/components/app-frame";
import { MissingProfile, SetupScreen, SuspendedScreen, UnavailableScreen } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots:
    process.env.NEXT_PUBLIC_APP_ENV === "live"
      ? { index: true, follow: true }
      : { index: false, follow: false },
};

export default async function LearnLayout({ children }: { children: ReactNode }) {
  const session = await getSessionState();

  if (session.status === "unconfigured") {
    return <SetupScreen missing={session.missing} />;
  }

  if (session.status === "unavailable") {
    return <UnavailableScreen message={session.message} />;
  }

  if (session.status === "missing-profile") {
    return <MissingProfile />;
  }

  if (session.status === "anonymous") {
    return (
      <AppFrame
        href="/learn"
        trailing={
          <Link className="btn-primary" href="/signup">
            Get started
          </Link>
        }
      >
        {children}
      </AppFrame>
    );
  }

  if (session.profile.suspended_at) {
    return <SuspendedScreen />;
  }

  if (!session.profile.onboarding_completed_at) {
    redirect("/start");
  }

  return (
    <AppFrame
      href="/missions"
      trailing={
        <AccountMenu
          username={session.profile.username}
          staff={session.profile.role === "admin" || session.profile.role === "moderator"}
        />
      }
    >
      {children}
    </AppFrame>
  );
}
