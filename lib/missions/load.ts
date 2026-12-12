import "server-only";

import { challengeName, isRetiredChallenge } from "@/lib/missions/names";
import type { PlanAnswer } from "@/lib/missions/plan-prompts";
import { missingMissionSql } from "@/lib/missions/rpc";
import type { CatalogMission, MemberMission, MissionDetail, MissionReading } from "@/lib/missions/types";
import { createClient } from "@/lib/supabase/server";

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function asMission(value: unknown): CatalogMission | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;

  if (typeof row.id !== "string" || typeof row.slug !== "string" || typeof row.name !== "string") {
    return null;
  }

  return {
    id: row.id,
    slug: row.slug,
    name: challengeName(row.name, row.slug),
    type: typeof row.type === "string" ? row.type : "science_backed",
    category: typeof row.category === "string" ? row.category : "lifestyle",
    rows: asArray<string>(row.rows).filter((item) => typeof item === "string"),
    target: typeof row.target === "string" ? row.target : "other",
    days: Number(row.days) || 1,
    difficulty: typeof row.difficulty === "string" ? row.difficulty : null,
    conditions: asArray<string>(row.conditions).filter((item) => typeof item === "string"),
    copyApproved: row.copyApproved === true,
    withYou: Number(row.withYou) || 0,
  };
}

function asMember(value: unknown): MemberMission | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;

  if (typeof row.id !== "string" || typeof row.slug !== "string" || typeof row.name !== "string") {
    return null;
  }

  const status = row.status === "completed" || row.status === "ended_early" ? row.status : "active";
  const tag = row.resultTag === "clean" || row.resultTag === "combo" ? row.resultTag : null;

  return {
    id: row.id,
    missionId: typeof row.missionId === "string" ? row.missionId : "",
    slug: row.slug,
    name: challengeName(row.name, row.slug),
    target: typeof row.target === "string" ? row.target : "other",
    conditions: asArray<string>(row.conditions).filter((item) => typeof item === "string"),
    durationDays: Number(row.durationDays) || 1,
    type: typeof row.type === "string" ? row.type : "science_backed",
    status,
    startedAt: typeof row.startedAt === "string" ? row.startedAt : new Date().toISOString(),
    endedAt: typeof row.endedAt === "string" ? row.endedAt : null,
    share: row.share === true,
    resultTag: tag,
    logDates: asArray<string>(row.logDates).filter((item) => typeof item === "string"),
    skipDates: asArray<string>(row.skipDates).filter((item) => typeof item === "string"),
    checkInWeeks: asArray<number>(row.checkInWeeks)
      .map((item) => Number(item))
      .filter((item) => Number.isFinite(item)),
    privatePlan: typeof row.privatePlan === "string" ? row.privatePlan : null,
    planAnswers: asPlanAnswers(row.planAnswers),
    milestoneCompletions: asMilestoneCompletions(row.milestoneCompletions),
    withYou: Number(row.withYou) || 0,
    checkedInToday: Number(row.checkedInToday) || 0,
  };
}

function asPlanAnswers(value: unknown): PlanAnswer[] {
  return asArray(value)
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const row = item as Record<string, unknown>;

      if (typeof row.key !== "string" || !row.key) {
        return null;
      }

      return {
        key: row.key,
        value: typeof row.value === "string" ? row.value : "",
        hidden: row.hidden === true,
      };
    })
    .filter((item): item is PlanAnswer => item !== null);
}

function asMilestoneCompletions(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const out: Record<string, string> = {};

  for (const [key, stamped] of Object.entries(value as Record<string, unknown>)) {
    if (typeof key === "string" && key && typeof stamped === "string" && stamped) {
      out[key] = stamped;
    }
  }

  return out;
}

export async function loadMissionHome() {
  const { supabase } = await createClient();
  const [catalog, mine] = await Promise.all([
    supabase.rpc("browse_missions"),
    supabase.rpc("my_missions"),
  ]);
  const needsSql = missingMissionSql(catalog.error) || missingMissionSql(mine.error);

  return {
    needsSql,
    missions: asArray(catalog.data)
      .map(asMission)
      .filter((item): item is CatalogMission => item !== null && !isRetiredChallenge(item.slug)),
    enrollments: asArray(mine.data)
      .map(asMember)
      .filter((item): item is MemberMission => item !== null && !isRetiredChallenge(item.slug)),
  };
}

export async function loadMission(slug: string) {
  if (isRetiredChallenge(slug)) {
    return { needsSql: false as const, missing: true as const, detail: null };
  }

  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("mission_detail", { p_slug: slug });

  if (missingMissionSql(error)) {
    return { needsSql: true as const, missing: false as const, detail: null };
  }

  const body = (data ?? {}) as {
    ok?: boolean;
    code?: string;
    reminder?: string | null;
    planAnswers?: unknown;
    mission?: unknown;
    enrollment?: unknown;
    readings?: unknown;
  };

  if (body.code === "unauthorized") {
    return { needsSql: true as const, missing: false as const, detail: null };
  }

  if (!body.ok || body.code === "missing") {
    return { needsSql: false as const, missing: true as const, detail: null };
  }

  const mission = body.mission as Record<string, unknown> | undefined;
  const parsed = asMission({
    ...mission,
    rows: [],
  });

  if (!parsed || !mission) {
    return { needsSql: false as const, missing: true as const, detail: null };
  }

  const detail: MissionDetail = {
    ...parsed,
    instructions: typeof mission.instructions === "string" ? mission.instructions : null,
    steps: asArray<string>(mission.steps).filter((item) => typeof item === "string"),
    doctorWarning: typeof mission.doctorWarning === "string" ? mission.doctorWarning : null,
    scienceGrade: typeof mission.scienceGrade === "string" ? mission.scienceGrade : null,
    scienceNote: typeof mission.scienceNote === "string" ? mission.scienceNote : null,
    cost: typeof mission.cost === "string" ? mission.cost : null,
    status: typeof mission.status === "string" ? mission.status : null,
    proposer: typeof mission.proposer === "string" ? mission.proposer : null,
    amount: typeof mission.amount === "string" ? mission.amount : null,
    ideaSource: typeof mission.ideaSource === "string" ? mission.ideaSource : null,
    memberCount: Number(mission.memberCount) || 0,
    flaggedByMe: mission.flaggedByMe === true,
  };
  const planAnswers = asPlanAnswers(body.planAnswers);
  const enrollment = asMember(
    body.enrollment
      ? {
          ...(body.enrollment as Record<string, unknown>),
          missionId: parsed.id,
          slug: parsed.slug,
          name: parsed.name,
          target: parsed.target,
          conditions: parsed.conditions,
          durationDays: parsed.days,
          planAnswers,
        }
      : null,
  );

  return {
    needsSql: false as const,
    missing: false as const,
    detail,
    enrollment,
    planAnswers,
    reminder: typeof body.reminder === "string" ? body.reminder : null,
    readings: asArray<MissionReading>(body.readings).filter(
      (item) => item && typeof item.metric === "string" && typeof item.measuredAt === "string",
    ),
  };
}
