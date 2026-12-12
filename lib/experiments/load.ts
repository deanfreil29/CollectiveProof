import "server-only";

import type { Proposal, ProposalNote } from "@/lib/experiments/types";
import { chosenProposalTargets } from "@/lib/experiments/types";
import { asScienceOutcome, emptyMedStart } from "@/lib/reviews/present";
import type { MedStartStats, Scorecard, ScoreStats } from "@/lib/reviews/types";
import { createClient } from "@/lib/supabase/server";

export async function loadProposals() {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("my_proposals");

  if (missingPhase4(error)) {
    return { needsSql: true, proposals: [] as Proposal[], notes: [] as ProposalNote[] };
  }

  const body = (data ?? {}) as { ok?: boolean; proposals?: unknown; notes?: unknown };

  if (error || !body.ok) {
    return { needsSql: false, proposals: [] as Proposal[], notes: [] as ProposalNote[] };
  }

  return {
    needsSql: false,
    proposals: asArray(body.proposals).map(asProposal).filter((item): item is Proposal => item !== null),
    notes: asArray(body.notes).map(asNote).filter((item): item is ProposalNote => item !== null),
  };
}

function missingPhase4(error: { code?: string; message?: string } | null) {
  if (!error) {
    return false;
  }

  return error.code === "PGRST202" || /my_proposals|Could not find the function/i.test(error.message ?? "");
}

function asProposal(value: unknown): Proposal | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  const status = row.status;
  const condition =
    row.condition === "cholesterol"
      ? "cholesterol"
      : row.condition === "both"
        ? "both"
        : "blood_pressure";

  if (typeof row.id !== "string" || typeof row.slug !== "string" || typeof row.name !== "string") {
    return null;
  }

  if (
    status !== "draft" &&
    status !== "unlisted" &&
    status !== "live" &&
    status !== "hidden" &&
    status !== "rejected"
  ) {
    return null;
  }

  const lane = row.lane === "green" || row.lane === "yellow" || row.lane === "red" ? row.lane : null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    status,
    lane,
    reason: typeof row.reason === "string" ? row.reason : null,
    createdAt: typeof row.createdAt === "string" ? row.createdAt : "",
    memberCount: finite(row.memberCount, 0, 100000) ?? 0,
    what: typeof row.what === "string" ? row.what : "",
    amount: typeof row.amount === "string" ? row.amount : "",
    days: finite(row.days, 1, 3650) ?? 1,
    target: typeof row.target === "string" ? row.target : "other",
    targets: chosenProposalTargets(row.targets, typeof row.target === "string" ? row.target : ""),
    source: typeof row.source === "string" ? row.source : "personal",
    reasoning: typeof row.reasoning === "string" ? row.reasoning : "",
    citations: typeof row.citations === "string" ? row.citations : "",
    condition,
    score: asScore(row.score),
  };
}

function asNote(value: unknown): ProposalNote | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;

  if (typeof row.id !== "string" || typeof row.body !== "string") {
    return null;
  }

  return {
    id: row.id,
    body: row.body,
    href: typeof row.href === "string" ? row.href : null,
  };
}

function asScore(value: unknown): Scorecard | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;

  return {
    science: typeof row.science === "string" ? row.science : "not_studied",
    scienceOutcome: asScienceOutcome(row.scienceOutcome),
    stars: finite(row.stars, 1, 5),
    starCount: finite(row.starCount, 0, 100000) ?? 0,
    lowerIsBetter: row.lowerIsBetter !== false,
    clean: asStats(row.clean),
    combo: asStats(row.combo),
    bpMed: asMedStart(row.bpMed),
    cholesterolMed: asMedStart(row.cholesterolMed),
  };
}

function asMedStart(value: unknown): MedStartStats {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const answered = finite(row.answered, 0, 100000) ?? 0;
  const started = finite(row.started, 0, 100000) ?? 0;
  const ready = row.ready === true && answered >= 10;
  const percent = finite(row.percent, 0, 100);

  if (!ready || percent === null) {
    return { ...emptyMedStart(), answered, started };
  }

  return { ready: true, answered, started, percent };
}

function asStats(value: unknown): ScoreStats {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const count = finite(row.count, 0, 100000) ?? 0;
  const ready = row.ready === true && count >= 10;
  const medianPercent = finite(row.medianPercent, -100, 500);
  const medianAbsolute = finite(row.medianAbsolute, -1000, 1000);

  if (!ready || medianPercent === null || medianAbsolute === null) {
    return { ready: false, count };
  }

  return {
    ready: true,
    count,
    medianPercent,
    medianAbsolute,
    lowPercent: finite(row.lowPercent, -100, 500) ?? undefined,
    highPercent: finite(row.highPercent, -100, 500) ?? undefined,
    lowAbsolute: finite(row.lowAbsolute, -1000, 1000) ?? undefined,
    highAbsolute: finite(row.highAbsolute, -1000, 1000) ?? undefined,
    diastolicAbsolute: finite(row.diastolicAbsolute, -300, 300) ?? undefined,
  };
}

function asArray(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function finite(value: unknown, min: number, max: number) {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;

  if (!Number.isFinite(number) || number < min || number > max) {
    return null;
  }

  return number;
}
