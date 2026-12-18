import type { Metadata } from "next";

import { AuthShell } from "@/components/auth-shell";
import { SignupForm } from "@/components/signup-form";
import { MissingProfile, UnavailableScreen } from "@/components/status-screens";
import { signupFeedback } from "@/lib/auth/feedback";
import { getSessionState, redirectFor } from "@/lib/auth/session";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Create account",
  "Create a Collective Proof account to start challenges and save readings.",
  { path: "/signup", robots: { index: false, follow: false } },
);

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSessionState();
  const params = await searchParams;
  const feedback = signupFeedback(params.error);
  redirectFor(session, "public");

  if (session.status === "unavailable") {
    return <UnavailableScreen message={session.message} />;
  }

  if (session.status === "missing-profile") {
    return <MissingProfile />;
  }

  return (
    <AuthShell
      title="Create account"
      back
      notice={
        session.status === "unconfigured"
          ? `Add ${session.missing.join(", ")} to cp-app/.env.local, then restart the app. You can look through the form before that.`
          : undefined
      }
    >
      <SignupForm initialMessage={feedback?.message} initialField={feedback?.field} />
    </AuthShell>
  );
}
