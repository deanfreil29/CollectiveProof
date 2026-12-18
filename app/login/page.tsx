import type { Metadata } from "next";

import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/login-form";
import { MissingProfile, UnavailableScreen } from "@/components/status-screens";
import { loginMessage } from "@/lib/auth/feedback";
import { safeReturnPath } from "@/lib/auth/return-path";
import { getSessionState, redirectFor } from "@/lib/auth/session";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Log in",
  "Log in to Collective Proof to track challenges and readings.",
  { path: "/login", robots: { index: false, follow: false } },
);

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const session = await getSessionState();
  const params = await searchParams;
  const nextPath = safeReturnPath(params.next) ?? "";
  const initialMessage = loginMessage(params.error);
  redirectFor(session, "public");

  if (session.status === "unavailable") {
    return <UnavailableScreen message={session.message} />;
  }

  if (session.status === "missing-profile") {
    return <MissingProfile />;
  }

  return (
    <AuthShell
      title="Log in"
      back
      notice={
        session.status === "unconfigured"
          ? `Add ${session.missing.join(", ")} to cp-app/.env.local, then restart the app.`
          : undefined
      }
    >
      <LoginForm nextPath={nextPath} initialMessage={initialMessage} />
    </AuthShell>
  );
}
