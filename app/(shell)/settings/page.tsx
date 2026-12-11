import type { Metadata } from "next";

import { AccountGate } from "@/components/account-gate";
import { LeaderboardSetting } from "@/components/leaderboard-setting";
import { LeaderboardPrivacySqlPaste } from "@/components/sql-paste";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const live = process.env.NEXT_PUBLIC_APP_ENV === "live";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Sign in to change settings"
        detail="Leaderboard and privacy choices need an account."
        next="/settings"
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("leaderboard_opt_out")
    .eq("id", session.profile.id)
    .maybeSingle();

  if (error || !data || typeof data.leaderboard_opt_out !== "boolean") {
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
      <header className="stack">
        <h1 className="page-title">Settings</h1>
        <p className="page-kicker">Privacy choices for {session.profile.username}</p>
      </header>
      <LeaderboardSetting initialOptOut={data.leaderboard_opt_out} />
      <MedicalDisclaimer />
    </div>
  );
}
