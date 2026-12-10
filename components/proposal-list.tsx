"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { proposalOutcome } from "@/lib/experiments/present";
import type { Proposal, ProposalNote } from "@/lib/experiments/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

export function ProposalList({
  proposals,
  notes,
  needsSql,
  condition,
}: {
  proposals: Proposal[];
  notes: ProposalNote[];
  needsSql: boolean;
  condition: "blood_pressure" | "cholesterol";
}) {
  const visible = proposals.filter(
    (proposal) => proposal.condition === condition || proposal.condition === "both",
  );

  useEffect(() => {
    if (notes.length === 0) {
      return;
    }

    void fetch("/api/experiments/read", { method: "POST" });
  }, [notes.length]);

  return (
    <section className="stack proposal-section">
      <div className="section-head">
        <h2>My Proposals</h2>
      </div>
      <div className="proposal-panel stack">
        {visible.length === 0 && notes.length === 0 && !needsSql ? (
          <div className="proposal-empty">
            <div>
              <h3>Have an idea worth testing?</h3>
              <p>Suggest a practical action for the community to review and try.</p>
            </div>
            <Link className="btn-primary btn-warm" href={`/missions/propose?condition=${condition}`}>
              Propose new challenge
            </Link>
          </div>
        ) : (
          <>
            <div className="proposal-panel-head">
              <p>Track your challenge ideas and their review status.</p>
              <Link className="btn-primary btn-warm" href={`/missions/propose?condition=${condition}`}>
                Propose new challenge
              </Link>
            </div>
            {needsSql ? <p className="card">{MEMBER_UNAVAILABLE}</p> : null}
            {notes.map((note) => (
              <p key={note.id} className="card">
                {note.body}{" "}
                {note.href ? (
                  <Link href={note.href}>Open it</Link>
                ) : null}
              </p>
            ))}
            {visible.map((proposal) => (
              <ProposalCard key={proposal.id} proposal={proposal} />
            ))}
          </>
        )}
      </div>
    </section>
  );
}

function ProposalCard({ proposal }: { proposal: Proposal }) {
  const pill = statusPill(proposal);
  const router = useRouter();
  const outcome = proposalOutcome(proposal);
  const editable = proposal.status === "draft" || proposal.status === "unlisted";
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);

  async function withdraw() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/experiments/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: proposal.id }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      router.push("/missions");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(`${window.location.origin}/missions/${proposal.slug}`);
    setCopied(true);
  }

  return (
    <article className="card stack">
      <div className="badge-row">
        <span className={pill.className}>{pill.text}</span>
        <span className="stat-note">{formatDate(proposal.createdAt)}</span>
      </div>
      <h3>
        {proposal.status === "live" || proposal.status === "unlisted" ? (
          <Link href={`/missions/${proposal.slug}`}>{proposal.name}</Link>
        ) : (
          proposal.name
        )}
      </h3>
      {proposal.status === "rejected" && proposal.reason ? <p>{proposal.reason}</p> : null}
      {proposal.status === "draft" && proposal.reason ? <p>{proposal.reason}</p> : null}
      {outcome ? <p>{outcome}</p> : null}
      <div className="split-actions">
        {editable ? (
          <Link className="btn-secondary" href={`/missions/propose?id=${proposal.id}&condition=${proposal.condition}`}>
            Edit
          </Link>
        ) : null}
        {proposal.status === "unlisted" ? (
          <button type="button" className="btn-secondary" onClick={copyLink}>
            {copied ? "Link copied" : "Copy link"}
          </button>
        ) : null}
        {editable ? (
          <button type="button" className="btn-secondary" onClick={withdraw} disabled={pending}>
            {pending ? "Withdrawing…" : "Withdraw"}
          </button>
        ) : null}
      </div>
      {message ? <p className="form-error">{message}</p> : null}
    </article>
  );
}

function statusPill(proposal: Proposal) {
  if (proposal.status === "unlisted") {
    return { className: "badge badge-unlisted", text: `Unlisted · ${proposal.memberCount} of 10` };
  }

  if (proposal.status === "live") {
    return { className: "badge badge-live", text: "Live" };
  }

  if (proposal.status === "rejected" && proposal.reason === "You withdrew this proposal.") {
    return { className: "badge", text: "Withdrawn" };
  }

  if (proposal.status === "rejected") {
    return { className: "badge badge-rejected", text: "Not approved" };
  }

  if (proposal.status === "hidden") {
    return { className: "badge", text: "Hidden" };
  }

  return { className: "badge badge-pending", text: "Pending review" };
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
