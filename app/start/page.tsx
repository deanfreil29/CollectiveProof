import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OnboardingWizard } from "@/components/onboarding-wizard";
import { MissingProfile, SetupScreen, UnavailableScreen } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Get started",
  "Set up your Collective Proof account and pick a first challenge.",
  { path: "/start", robots: { index: false, follow: false } },
);

export default async function StartPage() {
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
    return <OnboardingWizard guest />;
  }

  if (session.status === "ready" && session.profile.onboarding_completed_at) {
    redirect("/missions");
  }

  return <OnboardingWizard />;
}
