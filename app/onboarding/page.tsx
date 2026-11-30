import type { Metadata } from "next";

import { AuthShell } from "@/components/auth-shell";
import { LogoutButton } from "@/components/logout-button";
import { OnboardingForm } from "@/components/onboarding-form";
import { MissingProfile, SetupScreen, UnavailableScreen } from "@/components/status-screens";
import { getSessionState, redirectFor } from "@/lib/auth/session";

export const metadata: Metadata = { title: "What do you want to lower?" };

export default async function OnboardingPage() {
  const session = await getSessionState();
  redirectFor(session, "onboarding");

  if (session.status === "unconfigured") {
    return <SetupScreen missing={session.missing} />;
  }

  if (session.status === "unavailable") {
    return <UnavailableScreen message={session.message} />;
  }

  if (session.status === "missing-profile") {
    return <MissingProfile />;
  }

  return (
    <AuthShell tagline="Pick a focus. Starting numbers are optional." trailing={<LogoutButton />}>
      <OnboardingForm />
    </AuthShell>
  );
}
