import type { Metadata } from "next";

import { AccountGate } from "@/components/account-gate";
import { SettingsPanel } from "@/components/settings-panel";
import { LeaderboardPrivacySqlPaste } from "@/components/sql-paste";
import { MedicalDisclaimer } from "@/components/status-screens";
import { loadMemberSettings } from "@/lib/account/load";
import { getSessionState } from "@/lib/auth/session";
import { shareMeta } from "@/lib/seo";

const live = process.env.NEXT_PUBLIC_APP_ENV === "live";

export const metadata: Metadata = shareMeta(
  "Settings",
  "Manage your Collective Proof account, privacy, and display settings.",
  { path: "/settings" },
);

export default async function SettingsPage() {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Sign in to change settings"
        detail="Sharing, display, and account choices need an account."
        next="/settings"
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const loaded = await loadMemberSettings(session.profile.id);

  if (!loaded.settings || loaded.needsLeaderboardSql) {
    return (
      <div className="stack">
        <h1 className="page-title">Settings</h1>
        <LeaderboardPrivacySqlPaste setup={!live} />
        <MedicalDisclaimer />
      </div>
    );
  }

  return (
    <div className="stack">
      <SettingsPanel initial={loaded.settings} />
      <MedicalDisclaimer />
    </div>
  );
}
