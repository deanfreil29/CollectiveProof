import { headers } from "next/headers";

import { Landing } from "@/components/auth-shell";
import { MissingProfile, UnavailableScreen } from "@/components/status-screens";
import { getSessionState, redirectFor } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await getSessionState();
  redirectFor(session, "public");

  if (session.status === "unconfigured") {
    const host = (await headers()).get("host") ?? "";
    const live = host === "collectiveproof.com" || host.endsWith(".collectiveproof.com");

    return (
      <Landing
        notice={
          live
            ? `The Worker is missing ${session.missing.join(", ")} at request time. On collectiveproofapp → Settings → Variables and Secrets, add them, click Deploy, then rebuild.`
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
