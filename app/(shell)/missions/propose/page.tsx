import type { Metadata } from "next";
import Link from "next/link";

import { ProposeForm } from "@/components/propose-form";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadProposals } from "@/lib/experiments/load";
import { PHASE4_SQL_MESSAGE } from "@/lib/experiments/types";

export const metadata: Metadata = { title: "Propose an experiment" };

export default async function ProposePage({
  searchParams,
}: {
  searchParams: Promise<{ name?: string; condition?: string; id?: string }>;
}) {
  const session = await getSessionState();

  if (session.status !== "ready") {
    return null;
  }

  const params = await searchParams;
  const condition = params.condition === "cholesterol" ? "cholesterol" : "blood_pressure";
  const loaded = await loadProposals();
  const existing = loaded.proposals.find((proposal) => proposal.id === params.id);
  const editable = !existing || existing.status === "draft" || existing.status === "unlisted";

  return (
    <div className="stack">
      <Link className="back-link" href="/missions">
        ← Challenges
      </Link>
      <h1 className="page-title">Propose an experiment</h1>
      {loaded.needsSql ? <p className="card">{PHASE4_SQL_MESSAGE}</p> : null}
      <ProposeForm
        id={existing?.id}
        name={existing?.name ?? params.name ?? ""}
        what={existing?.what ?? ""}
        amount={existing?.amount ?? ""}
        days={existing?.days ?? 14}
        target={existing?.target ?? (condition === "cholesterol" ? "ldl" : "blood_pressure")}
        source={existing?.source ?? "personal"}
        condition={existing?.condition ?? condition}
        editable={editable}
      />
      <MedicalDisclaimer />
    </div>
  );
}
