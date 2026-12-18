import type { Metadata } from "next";

import { DeskState } from "@/components/admin-desk";
import { loadStaff } from "@/lib/admin/load";

import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta("Metrics", "Collective Proof admin: metrics.");

export default async function AdminMetricsPage() {
  const loaded = await loadStaff("staff_metrics");

  if (loaded.state !== "ready") {
    return <DeskState state={loaded.state} message={loaded.data.message} />;
  }

  const metrics = loaded.data as {
    signups?: number;
    activeMissions?: number;
    completionRate?: number | null;
    checkInRate?: number | null;
    proSubscribers?: number;
    affiliateClicks?: number;
  };

  return (
    <div className="stack">
      <h1>Metrics</h1>
      <p>Counts only. No individual health numbers.</p>
      <dl className="metric-list">
        <div>
          <dt>Sign-ups</dt>
          <dd>{metrics.signups ?? 0}</dd>
        </div>
        <div>
          <dt>Active challenges</dt>
          <dd>{metrics.activeMissions ?? 0}</dd>
        </div>
        <div>
          <dt>Completion rate</dt>
          <dd>{rate(metrics.completionRate, "Not enough finished challenges yet.")}</dd>
        </div>
        <div>
          <dt>Check-in rate</dt>
          <dd>{rate(metrics.checkInRate, "Not enough challenges are old enough for a check-in.")}</dd>
        </div>
        <div>
          <dt>Pro subscribers</dt>
          <dd>{metrics.proSubscribers ?? 0}</dd>
        </div>
        <div>
          <dt>Affiliate clicks</dt>
          <dd>{metrics.affiliateClicks ?? 0}</dd>
        </div>
      </dl>
    </div>
  );
}

function rate(value: number | null | undefined, empty: string) {
  return typeof value === "number" ? `${value}%` : empty;
}
