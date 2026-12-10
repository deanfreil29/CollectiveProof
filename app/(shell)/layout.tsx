import type { ReactNode } from "react";
import Link from "next/link";

import { AccountMenu } from "@/components/account-menu";
import { AppFrame } from "@/components/app-frame";
import {
  MissingProfile,
  SetupScreen,
  SuspendedScreen,
  UnavailableScreen,
} from "@/components/status-screens";
import { getSessionState, redirectFor } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ShellLayout({ children }: { children: ReactNode }) {
  const session = await getSessionState();

  if (session.status !== "anonymous") {
    redirectFor(session, "app");
  }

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
        href="/missions?view=find"
        trailing={
          <Link className="btn-secondary" href="/login">
            Log in
          </Link>
        }
      >
        {children}
      </AppFrame>
    );
  }

  if (session.status !== "ready" || session.profile.suspended_at) {
    return session.status === "ready" ? <SuspendedScreen /> : null;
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
