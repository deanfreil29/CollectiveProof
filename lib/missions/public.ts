import "server-only";

import { challengeName, isRetiredChallenge } from "@/lib/missions/names";
import type { CatalogMission, MissionDetail } from "@/lib/missions/types";
import { createClient } from "@/lib/supabase/server";

const publicColumns =
  "id, slug, name, type, category, browse_rows, target_metric, duration_days, difficulty, instructions, how_it_works, doctor_warning, science_grade, science_note, estimated_cost, status, content_review_status, amount_note, idea_source, grade_public, mission_conditions(conditions(slug))" as const;

type MissionRow = {
  id: string;
  slug: string;
  name: string;
  type: string;
  category: string;
  browse_rows: string[] | null;
  target_metric: string;
  duration_days: number;
  difficulty: string | null;
  instructions: string | null;
  how_it_works: unknown;
  doctor_warning: string | null;
  science_grade: string | null;
  science_note: string | null;
  estimated_cost: string | null;
  status: string | null;
  content_review_status: string;
  amount_note: string | null;
  idea_source: string | null;
  grade_public: boolean | null;
  mission_conditions: unknown;
};

export async function loadPublicCatalog() {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("missions")
    .select(publicColumns)
    .in("status", ["live", "unlisted"])
    .eq("content_review_status", "approved")
    .order("name");

  if (error) {
    return { failed: true as const, missions: [] as CatalogMission[] };
  }

  return {
    failed: false as const,
    missions: ((data ?? []) as MissionRow[])
      .map(asCatalog)
      .filter((item): item is CatalogMission => item !== null),
  };
}

export async function loadPublicMission(slug: string) {
  if (isRetiredChallenge(slug)) {
    return { failed: false as const, missing: true as const, detail: null };
  }

  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("missions")
    .select(publicColumns)
    .eq("slug", slug)
    .in("status", ["live", "unlisted"])
    .eq("content_review_status", "approved")
    .maybeSingle();

  if (error) {
    return { failed: true as const, missing: false as const, detail: null };
  }

  const detail = data ? asDetail(data as MissionRow) : null;

  if (!detail) {
    return { failed: false as const, missing: true as const, detail: null };
  }

  return { failed: false as const, missing: false as const, detail };
}

function asCatalog(row: MissionRow): CatalogMission | null {
  const detail = asDetail(row);

  if (!detail) {
    return null;
  }

  return {
    id: detail.id,
    slug: detail.slug,
    name: detail.name,
    type: detail.type,
    category: detail.category,
    rows: Array.isArray(row.browse_rows) ? row.browse_rows.filter((item) => typeof item === "string") : [],
    target: detail.target,
    days: detail.days,
    difficulty: detail.difficulty,
    conditions: detail.conditions,
    copyApproved: detail.copyApproved,
    withYou: 0,
  };
}

function asDetail(row: MissionRow): MissionDetail | null {
  if (!row.id || !row.slug || !row.name || isRetiredChallenge(row.slug)) {
    return null;
  }

  if (row.content_review_status !== "approved" || (row.status !== "live" && row.status !== "unlisted")) {
    return null;
  }

  const approved = true;
  const community = row.type === "community";

  return {
    id: row.id,
    slug: row.slug,
    name: challengeName(row.name, row.slug),
    type: row.type || "science_backed",
    category: row.category || "lifestyle",
    target: row.target_metric || "other",
    days: Number(row.duration_days) || 1,
    difficulty: row.difficulty,
    conditions: conditionSlugs(row.mission_conditions),
    copyApproved: approved,
    steps: approved || community ? asSteps(row.how_it_works) : [],
    doctorWarning: approved ? row.doctor_warning : null,
    scienceGrade: row.grade_public || approved ? row.science_grade : null,
    scienceNote: publicNote(row.science_note, row.grade_public === true || approved),
    cost: approved ? row.estimated_cost : null,
    status: row.status,
    proposer: null,
    amount: community ? row.amount_note : null,
    ideaSource: community ? row.idea_source : null,
    memberCount: 0,
    flaggedByMe: false,
    instructions: publicInstructions(row.instructions),
  };
}

function publicInstructions(value: string | null) {
  const text = value?.trim() ?? "";

  if (!text || /^DRAFT, needs review\b/i.test(text) || /placeholder/i.test(text)) {
    return null;
  }

  return value;
}

function publicNote(value: string | null, visible: boolean) {
  if (!visible || !value) {
    return null;
  }

  if (/draft|sample/i.test(value)) {
    return null;
  }

  return value;
}

function asSteps(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function conditionSlugs(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  const slugs = value.flatMap((row) => {
    if (!row || typeof row !== "object") {
      return [];
    }

    const conditions = (row as { conditions?: unknown }).conditions;
    const list = Array.isArray(conditions) ? conditions : conditions ? [conditions] : [];

    return list.flatMap((condition) => {
      if (!condition || typeof condition !== "object") {
        return [];
      }

      const slug = (condition as { slug?: unknown }).slug;
      return typeof slug === "string" ? [slug] : [];
    });
  });

  return [...new Set(slugs)];
}
