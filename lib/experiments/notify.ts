import "server-only";

import { escapeHtml, sendEmail } from "@/lib/email/send";
import { siteOrigin } from "@/lib/reminders/config";
import { createAdminClient } from "@/lib/supabase/admin";

/** Comma-separated admin addresses that get an email for each new or edited proposal. */
export function proposalAdminEmails() {
  return (process.env.ADMIN_NOTIFY_EMAIL ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
}

export async function emailProposalReceived(input: { to: string | undefined; name: string; editing: boolean }) {
  if (!input.to) {
    return false;
  }

  const href = `${siteOrigin()}/missions`;
  const lead = input.editing
    ? `We got your changes to “${input.name}”.`
    : `We got your proposal, “${input.name}”.`;
  const next = "An admin will review it, usually within a few days. We'll email you when it's decided.";
  const result = await sendEmail({
    to: [input.to],
    subject: "We got your challenge proposal",
    text: [lead, "", next, "", href].join("\n"),
    html: layout(lead, next, href, "Open Collective Proof"),
  });

  return result.ok;
}

export async function emailAdminsNewProposal(input: { name: string; editing: boolean }) {
  const to = proposalAdminEmails();

  if (to.length === 0) {
    return;
  }

  const href = `${siteOrigin()}/admin`;
  const lead = input.editing ? `A proposal was edited: “${input.name}”.` : `New proposal: “${input.name}”.`;
  const next = "It is waiting in the review queue.";

  await sendEmail({
    to,
    subject: input.editing ? `Proposal edited: ${input.name}` : `New proposal: ${input.name}`,
    text: [lead, next, "", href].join("\n"),
    html: layout(lead, next, href, "Open review queue"),
  });
}

/** Emails the proposer after a staff decision. Never throws; the decision is already saved. */
export async function emailProposalDecision(missionId: string, decision: string) {
  if (decision !== "approve" && decision !== "reject" && decision !== "changes") {
    return;
  }

  try {
    const admin = createAdminClient();
    const { data: mission } = await admin
      .from("missions")
      .select("id, name, slug, proposer_id, triage_reason")
      .eq("id", missionId)
      .maybeSingle();

    if (!mission?.proposer_id) {
      return;
    }

    const { data: proposer } = await admin.auth.admin.getUserById(mission.proposer_id);
    const to = proposer.user?.email;

    if (!to) {
      return;
    }

    const name = String(mission.name ?? "your proposal");
    const note = typeof mission.triage_reason === "string" ? mission.triage_reason.trim() : "";
    const origin = siteOrigin();
    let subject: string;
    let lead: string;
    let next: string;
    let href: string;
    let button: string;

    if (decision === "approve") {
      subject = "Your challenge proposal is approved";
      lead = `“${name}” is approved.`;
      next = "It stays unlisted until 10 members join. Share the link to get it going.";
      href = `${origin}/missions/${mission.slug}`;
      button = "Open challenge";
    } else if (decision === "reject") {
      subject = "About your challenge proposal";
      lead = `We can't post “${name}”.`;
      next = `${note ? `${note} ` : ""}Talk to a doctor before changing a medicine.`;
      href = `${origin}/missions`;
      button = "Open Collective Proof";
    } else {
      subject = "A change was requested on your proposal";
      lead = `A reviewer asked for a change to “${name}”.`;
      next = note || "Open the proposal to see what to change.";
      href = `${origin}/missions/propose?id=${mission.id}`;
      button = "Edit proposal";
    }

    await sendEmail({
      to: [to],
      subject,
      text: [lead, "", next, "", href].join("\n"),
      html: layout(lead, next, href, button),
    });
  } catch {
    return;
  }
}

function layout(lead: string, next: string, href: string, button: string) {
  return `
    <p style="font-size:18px;line-height:1.5;color:#111">${escapeHtml(lead)}</p>
    <p style="font-size:17px;line-height:1.5;color:#222">${escapeHtml(next)}</p>
    <p><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 18px;background:#0F766E;color:#fff;text-decoration:none;border-radius:10px;font-weight:600">${escapeHtml(button)}</a></p>
  `;
}
