import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth-shell";
import { SignupForm } from "@/components/signup-form";
import { MissingProfile, UnavailableScreen } from "@/components/status-screens";
import { signupFeedback } from "@/lib/auth/feedback";
import { getSessionState, redirectFor } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Create account" };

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
      tagline="Lower your numbers, one challenge at a time."
      notice={
        session.status === "unconfigured"
          ? `Add ${session.missing.join(", ")} to cp-app/.env.local, then restart the app. You can look through the form before that.`
          : undefined
      }
      trailing={
        <Link className="btn-secondary" href="/login">
          Log in
        </Link>
      }
    >
      <SignupForm initialMessage={feedback?.message} initialField={feedback?.field} />
    </AuthShell>
  );
}
