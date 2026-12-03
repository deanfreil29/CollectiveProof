import type { Metadata } from "next";
import Link from "next/link";

import { AccountGate } from "@/components/account-gate";
import { LogDesk } from "@/components/log-desk";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadMissionHome } from "@/lib/missions/load";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Log numbers" };

export default async function LogPage() {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Log in to save a reading"
        detail="Reading logs stay with your account."
        next="/missions/log"
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const [{ supabase }, home] = await Promise.all([createClient(), loadMissionHome()]);
  const { data } = await supabase
    .from("readings")
    .select("id, metric, value, unit, measured_at, entered_at")
    .order("measured_at", { ascending: false })
    .limit(20);

  return (
    <div className="stack">
      <Link className="back-link" href="/missions">
        ← Challenges
      </Link>
      <h1 className="page-title">Log numbers</h1>
      <LogDesk
        enrollments={home.enrollments}
        unitPreference={session.profile.unit_preference}
        readings={(data ?? []) as {
          id: string;
          metric: string;
          value: number | string;
          unit: string;
          measured_at: string;
          entered_at: string;
        }[]}
      />
      <MedicalDisclaimer />
    </div>
  );
}
