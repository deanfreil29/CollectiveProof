import "server-only";

import { ENGAGEMENT_SQL_MESSAGE, type ProofWin, type SeasonCohort } from "@/lib/engagement/types";
import { createClient } from "@/lib/supabase/server";

export { checkedInTodayCopy, formatProofWin, withYouCopy } from "@/lib/engagement/present";

function asArray(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function missingEngagementSql(error: { code?: string; message?: string } | null) {
  if (!error) {
    return false;
  }

  return (
    error.code === "PGRST202" ||
    /season_cohorts|recent_proof_wins|challenge_with_you|reminder_sends/i.test(error.message || "")
  );
}

export async function loadSeasonCohorts() {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("season_cohorts");

  if (missingEngagementSql(error)) {
    return { needsSql: true as const, failed: false as const, cohorts: [] as SeasonCohort[], message: ENGAGEMENT_SQL_MESSAGE };
  }

  if (error) {
    return { needsSql: false as const, failed: true as const, cohorts: [] as SeasonCohort[], message: null };
  }

  const cohorts = asArray(data).flatMap((row) => {
    if (!row || typeof row !== "object") {
      return [];
    }

    const item = row as Record<string, unknown>;

    if (typeof item.seasonId !== "string" || typeof item.slug !== "string") {
      return [];
    }

    return [
      {
        seasonId: item.seasonId,
        slug: item.slug,
        enrolled: Number(item.enrolled) || 0,
      },
    ];
  });

  return { needsSql: false as const, failed: false as const, cohorts, message: null };
}

export async function loadRecentProofWins() {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("recent_proof_wins");

  if (missingEngagementSql(error)) {
    return { needsSql: true as const, failed: false as const, wins: [] as ProofWin[], message: ENGAGEMENT_SQL_MESSAGE };
  }

  if (error) {
    return { needsSql: false as const, failed: true as const, wins: [] as ProofWin[], message: null };
  }

  const wins = asArray(data).flatMap((row) => {
    if (!row || typeof row !== "object") {
      return [];
    }

    const item = row as Record<string, unknown>;
    const absolute = Number(item.absolute);

    if (typeof item.missionSlug !== "string" || typeof item.missionName !== "string" || !Number.isFinite(absolute)) {
      return [];
    }

    return [
      {
        missionSlug: item.missionSlug,
        missionName: item.missionName,
        target: typeof item.target === "string" ? item.target : "other",
        absolute,
        diastolicAbsolute: Number.isFinite(Number(item.diastolicAbsolute)) ? Number(item.diastolicAbsolute) : null,
        percent: Number.isFinite(Number(item.percent)) ? Number(item.percent) : null,
        endedAt: typeof item.endedAt === "string" ? item.endedAt : "",
      },
    ];
  });

  return { needsSql: false as const, failed: false as const, wins, message: null };
}
