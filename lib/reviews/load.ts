import "server-only";

import { challengeName, isRetiredChallenge } from "@/lib/missions/names";
import { asMemberOutcome } from "@/lib/reviews/outcome";
import { asScienceOutcome } from "@/lib/reviews/present";
import type { LeaderRow, ProofStanding, PublicReview, ReviewKind, ReviewListItem, ReviewPageData, Scorecard, ScoreStats } from "@/lib/reviews/types";
import { createClient } from "@/lib/supabase/server";

type RpcError = { code?: string; message?: string };

export function missingReviewSql(error: RpcError | null) {
  if (!error) {
    return false;
  }

  return (
    error.code === "PGRST202" ||
    /review_catalog|review_page|Could not find the function/i.test(error.message ?? "")
  );
}

export async function loadReviewCatalog() {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("review_catalog");

  if (missingReviewSql(error)) {
    return { needsSql: true as const, failed: false as const, items: [] as ReviewListItem[] };
  }

  if (error) {
    return { needsSql: false as const, failed: true as const, items: [] as ReviewListItem[] };
  }

  return {
    needsSql: false as const,
    failed: false as const,
    items: asArray(data).map(asItem).filter((item): item is ReviewListItem => item !== null),
  };
}

export async function loadReviewPage(kind: string, slug: string) {
  if (kind !== "mission" && kind !== "item") {
    return { needsSql: false as const, missing: true as const, failed: false as const, page: null };
  }

  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("review_page", { p_kind: kind, p_slug: slug });

  if (missingReviewSql(error)) {
    return { needsSql: true as const, missing: false as const, failed: false as const, page: null };
  }

  if (error || !data || typeof data !== "object") {
    return { needsSql: false as const, missing: false as const, failed: true as const, page: null };
  }

  const body = data as Record<string, unknown>;

  if (body.ok !== true) {
    return {
      needsSql: false as const,
      missing: body.code === "missing",
      failed: body.code !== "missing",
      page: null,
    };
  }

  const item = asItem(body.item);

  if (!item) {
    return { needsSql: false as const, missing: true as const, failed: false as const, page: null };
  }

  const page: ReviewPageData = {
    item,
    effectsReady: body.effectsReady === true,
    effects: asArray(body.effects)
      .map((entry) => {
        if (!entry || typeof entry !== "object") {
          return null;
        }

        const row = entry as Record<string, unknown>;
        const percent = finite(row.percent, 0, 100);

        if (typeof row.name !== "string" || percent === null) {
          return null;
        }

        return { name: row.name.slice(0, 80), percent };
      })
      .filter((entry): entry is { name: string; percent: number } => entry !== null),
    stoppedPercent: finite(body.stoppedPercent, 0, 100),
    cost: approvedText(body.cost),
    reviews: asArray(body.reviews).map(asReview).filter((review): review is PublicReview => review !== null),
    mine: asMine(body.mine),
  };

  return { needsSql: false as const, missing: false as const, failed: false as const, page };
}

export async function loadMissionDirectReviews(missionId: string) {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("mission_direct_review_data", {
    p_mission_id: missionId,
  });

  if (
    error?.code === "PGRST202" ||
    /mission_direct_review_data|Could not find the function/i.test(error?.message ?? "")
  ) {
    return {
      ready: false as const,
      reviews: [] as PublicReview[],
      mine: null as ReviewPageData["mine"],
    };
  }

  if (error || !data || typeof data !== "object") {
    return {
      ready: true as const,
      reviews: [] as PublicReview[],
      mine: null as ReviewPageData["mine"],
    };
  }

  const body = data as Record<string, unknown>;

  return {
    ready: true as const,
    reviews: asArray(body.reviews).map(asReview).filter((review): review is PublicReview => review !== null),
    mine: asMine(body.mine),
  };
}

function asItem(value: unknown): ReviewListItem | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  const kind: ReviewKind | null = row.kind === "mission" || row.kind === "item" ? row.kind : null;

  if (!kind || typeof row.id !== "string" || typeof row.slug !== "string" || typeof row.name !== "string") {
    return null;
  }

  if (kind === "mission" && isRetiredChallenge(row.slug)) {
    return null;
  }

  return {
    kind,
    id: row.id,
    slug: row.slug,
    name: kind === "mission" ? challengeName(row.name, row.slug) : row.name,
    category: typeof row.category === "string" ? row.category : "lifestyle",
    type: typeof row.type === "string" ? row.type : "science_backed",
    conditions: asArray(row.conditions).filter((item): item is string => typeof item === "string"),
    target: typeof row.target === "string" ? row.target : "other",
    drugClass: typeof row.drugClass === "string" ? row.drugClass : null,
    score: asScore(row.score),
  };
}

function asScore(value: unknown): Scorecard {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const stars = finite(row.stars, 1, 5);

  return {
    science: typeof row.science === "string" ? row.science : "in_review",
    scienceOutcome: asScienceOutcome(row.scienceOutcome),
    stars,
    starCount: finite(row.starCount, 0, 100000) ?? 0,
    lowerIsBetter: row.lowerIsBetter !== false,
    clean: asStats(row.clean),
    combo: asStats(row.combo),
  };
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

function asReview(value: unknown): PublicReview | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  const stars = finite(row.stars, 1, 5);

  if (typeof row.id !== "string" || typeof row.username !== "string" || stars === null) {
    return null;
  }

  return {
    id: row.id,
    username: row.username,
    stars,
    text: typeof row.text === "string" ? row.text.slice(0, 2000) : null,
    verified: row.verified === true,
    helpful: finite(row.helpful, 0, 100000) ?? 0,
    mine: row.mine === true,
    voted: row.voted === true,
    createdAt: typeof row.createdAt === "string" ? row.createdAt : "",
  };
}

function asMine(value: unknown) {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  const stars = finite(row.stars, 1, 5);

  if (stars === null) {
    return null;
  }

  return { stars, verified: row.verified === true, outcome: asMemberOutcome(row.outcome) };
}

function approvedText(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const text = value.trim();

  if (!text || /draft|sample/i.test(text)) {
    return null;
  }

  return text;
}

export async function loadProofLeaders() {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("proof_leaderboard");

  if (error?.code === "PGRST202" || /proof_leaderboard|Could not find the function/i.test(error?.message ?? "")) {
    return { needsSql: true as const, failed: false as const, rows: [] as LeaderRow[] };
  }

  if (error) {
    return { needsSql: false as const, failed: true as const, rows: [] as LeaderRow[] };
  }

  return { needsSql: false as const, failed: false as const, rows: asLeaders(data) };
}

export async function loadMyStanding() {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("my_proof_standing");

  if (error?.code === "PGRST202" || /my_proof_standing|Could not find the function/i.test(error?.message ?? "")) {
    return { needsSql: true as const, failed: false as const, standing: null };
  }

  if (error) {
    return { needsSql: false as const, failed: true as const, standing: null };
  }

  const standing = asStanding(data);

  if (!standing) {
    return { needsSql: false as const, failed: true as const, standing: null };
  }

  return { needsSql: false as const, failed: false as const, standing };
}

function asLeaders(value: unknown): LeaderRow[] {
  const parsed = typeof value === "string" ? safeJson(value) : value;

  return asArray(parsed).flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }

    const row = item as Record<string, unknown>;
    const rank = finite(row.rank, 1, 10);
    const score = finite(row.score, 1, 100000);

    if (typeof row.username !== "string" || rank === null || score === null) {
      return [];
    }

    const bp = row.bp === "130" || row.bp === "140" ? row.bp : "none";
    const ldl = row.ldl === "55" || row.ldl === "70" || row.ldl === "100" ? row.ldl : "none";

    return [
      {
        rank,
        username: row.username,
        score,
        completion: finite(row.completion, 0, 100) ?? 0,
        challenges: finite(row.challenges, 0, 1000) ?? 0,
        extraDays: finite(row.extraDays, 0, 10000) ?? 0,
        completed: finite(row.completed, 0, 100000) ?? 0,
        bp,
        ldl,
        tg150: row.tg150 === true,
        apob100: row.apob100 === true,
        apob80: row.apob80 === true,
        apob65: row.apob65 === true,
      },
    ];
  });
}

function asStanding(value: unknown): ProofStanding | null {
  const parsed = typeof value === "string" ? safeJson(value) : value;

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }

  const row = parsed as Record<string, unknown>;

  if (row.ok !== true) {
    return null;
  }

  const score = whole(row.score, 0, 240);
  const total = whole(row.total, 0, 1000000);
  const completed = whole(row.completed, 0, 100000);
  const rank = row.rank === null ? null : whole(row.rank, 1, 1000000);

  if (
    score === null ||
    total === null ||
    completed === null ||
    (row.rank !== null && rank === null) ||
    typeof row.bp140 !== "boolean" ||
    typeof row.bp130 !== "boolean" ||
    typeof row.ldl100 !== "boolean" ||
    typeof row.ldl70 !== "boolean" ||
    typeof row.ldl55 !== "boolean"
  ) {
    return null;
  }

  if (score === 0 && rank !== null) {
    return null;
  }

  if (score > 0 && (rank === null || total < 1 || rank > total)) {
    return null;
  }

  if ((row.bp130 && !row.bp140) || (row.ldl55 && (!row.ldl70 || !row.ldl100)) || (row.ldl70 && !row.ldl100)) {
    return null;
  }

  // A project still on the older my_proof_standing() omits these keys; treat them as unearned.
  const tg150 = row.tg150 === true;
  const apob100 = row.apob100 === true;
  const apob80 = row.apob80 === true;
  const apob65 = row.apob65 === true;

  if ((apob65 && !apob80) || (apob80 && !apob100)) {
    return null;
  }

  return {
    rank,
    total,
    score,
    completed,
    bp140: row.bp140,
    bp130: row.bp130,
    ldl100: row.ldl100,
    ldl70: row.ldl70,
    ldl55: row.ldl55,
    tg150,
    apob100,
    apob80,
    apob65,
  };
}

function safeJson(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return [];
  }
}

function asArray(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function finite(value: unknown, low: number, high: number) {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;

  if (!Number.isFinite(number) || number < low || number > high) {
    return null;
  }

  return number;
}

function whole(value: unknown, low: number, high: number) {
  const number = finite(value, low, high);

  if (number === null || !Number.isInteger(number)) {
    return null;
  }

  return number;
}
