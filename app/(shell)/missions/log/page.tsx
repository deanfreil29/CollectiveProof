import type { Metadata } from "next";
import Link from "next/link";

import { AccountGate } from "@/components/account-gate";
import { LogDesk } from "@/components/log-desk";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadMissionHome } from "@/lib/missions/load";

export const metadata: Metadata = { title: "Log numbers" };

export default async function LogPage() {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Create an account to save a reading"
        detail="Entering numbers on the Dashboard needs an account."
        next="/missions/log"
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const home = await loadMissionHome();

  return (
    <div className="stack">
      <Link className="back-link" href="/missions">
        ← Challenges
      </Link>
      <h1 className="page-title">Log numbers</h1>
      <LogDesk
        enrollments={home.enrollments}
        unitPreference={session.profile.unit_preference}
        keepPrivateDefault={!session.profile.share_community_readings}
      />
      <MedicalDisclaimer />
    </div>
  );
}
