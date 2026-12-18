import type { Metadata } from "next";
import Link from "next/link";

import { AccountGate } from "@/components/account-gate";
import { ProposeForm } from "@/components/propose-form";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadProposals } from "@/lib/experiments/load";
import { shareMeta } from "@/lib/seo";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export const metadata: Metadata = shareMeta(
  "Propose a challenge",
  "Propose a community experiment for Collective Proof members.",
  { path: "/missions/propose" },
);

export default async function ProposePage({
  searchParams,
}: {
  searchParams: Promise<{ name?: string; condition?: string; id?: string }>;
}) {
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Log in to propose a challenge"
        detail="Proposing a challenge needs an account."
        next="/missions/propose"
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const params = await searchParams;
  const condition =
    params.condition === "cholesterol"
      ? "cholesterol"
      : params.condition === "both"
        ? "both"
        : "blood_pressure";
  const loaded = await loadProposals();
  const existing = loaded.proposals.find((proposal) => proposal.id === params.id);
  const editable = !existing || existing.status === "draft" || existing.status === "unlisted";

  return (
    <div className="stack">
      <Link className="back-link" href="/missions">
        ← Challenges
      </Link>
      <h1 className="page-title">Propose a challenge</h1>
      {loaded.needsSql ? <p className="card">{MEMBER_UNAVAILABLE}</p> : null}
      <ProposeForm
        id={existing?.id}
        name={existing?.name ?? params.name ?? ""}
        what={existing?.what ?? ""}
        amount={existing?.amount ?? ""}
        days={existing?.days ?? 14}
        target={existing?.target ?? (condition === "cholesterol" ? "ldl" : "blood_pressure")}
        targets={existing?.targets}
        source={existing?.source ?? "personal"}
        condition={existing?.condition ?? condition}
        reasoning={existing?.reasoning ?? ""}
        citations={existing?.citations ?? ""}
        editable={editable}
      />
      <MedicalDisclaimer />
    </div>
  );
}
