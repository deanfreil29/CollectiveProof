import { Landing } from "@/components/auth-shell";
import { MissingProfile, UnavailableScreen } from "@/components/status-screens";
import { getSessionState, redirectFor } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await getSessionState();
  redirectFor(session, "public");

  if (session.status === "unconfigured") {
    return (
      <Landing
        notice={
          process.env.NEXT_PUBLIC_APP_ENV === "live"
            ? `Set ${session.missing.join(", ")} on the Cloudflare Worker under Settings → Variables and secrets (Runtime), then deploy again.`
            : `Add ${session.missing.join(", ")} to cp-app/.env.local, then restart the app.`
        }
      />
    );
  }

  if (session.status === "unavailable") {
    return <UnavailableScreen message={session.message} />;
  }

  if (session.status === "missing-profile") {
    return <MissingProfile />;
  }

  return <Landing />;
}
