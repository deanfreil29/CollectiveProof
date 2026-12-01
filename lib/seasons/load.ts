import "server-only";

import { parseSeasonConfig, emptySeasonConfig } from "@/lib/seasons/config";
import { missingCalendarSeasonSql, missingSeasonSql, type SeasonEntryRow, type SeasonRow } from "@/lib/seasons/types";
import { createClient } from "@/lib/supabase/server";

function isoDate(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  return value.slice(0, 10);
}

function asSeason(value: unknown): SeasonRow | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;

  if (typeof row.id !== "string" || typeof row.slug !== "string" || typeof row.name !== "string") {
    return null;
  }

  const season: SeasonRow = {
    id: row.id,
    slug: row.slug,
    name: row.name,
    registrationOpens: isoDate(row.registration_opens),
    startsOn: isoDate(row.starts_on),
    endsOn: isoDate(row.ends_on),
    ldlFinishWindowStart: isoDate(row.ldl_finish_window_start),
    ldlFinishWindowEnd: isoDate(row.ldl_finish_window_end),
    officialResultsOn: isoDate(row.official_results_on),
  };

  if (Object.values(season).some((item) => item === "")) {
    return null;
  }

  return season;
}

function asEntry(value: unknown, rankableByEntry: Map<string, boolean>): SeasonEntryRow | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  const bib = typeof row.bib_number === "number" ? row.bib_number : Number(row.bib_number);

  if (
    typeof row.id !== "string" ||
    typeof row.season_id !== "string" ||
    typeof row.condition !== "string" ||
    !Number.isInteger(bib)
  ) {
    return null;
  }

  return {
    id: row.id,
    seasonId: row.season_id,
    condition: row.condition,
    bibNumber: bib,
    rankable: rankableByEntry.get(row.id) ?? true,
  };
}

export async function loadSeasonBundle() {
  const { supabase } = await createClient();
  const ensured = await supabase.rpc("ensure_calendar_seasons");
  const needsCalendarSql = missingCalendarSeasonSql(ensured.error);
  const [seasons, entries, config, scores] = await Promise.all([
    supabase
      .from("seasons")
      .select(
        "id, slug, name, registration_opens, starts_on, ends_on, ldl_finish_window_start, ldl_finish_window_end, official_results_on",
      )
      .order("starts_on", { ascending: true }),
    supabase.from("season_entries").select("id, season_id, condition, bib_number"),
    supabase.from("season_config").select("key, value"),
    supabase.from("season_scores").select("season_entry_id, rankable"),
  ]);
  const error = seasons.error ?? entries.error ?? config.error ?? scores.error;

  if (missingSeasonSql(error)) {
    return {
      needsSql: true as const,
      needsCalendarSql,
      failed: false as const,
      seasons: [] as SeasonRow[],
      entries: [] as SeasonEntryRow[],
      config: emptySeasonConfig(),
    };
  }

  if (error) {
    return {
      needsSql: false as const,
      needsCalendarSql,
      failed: true as const,
      seasons: [] as SeasonRow[],
      entries: [] as SeasonEntryRow[],
      config: emptySeasonConfig(),
    };
  }

  const configRows = Array.isArray(config.data)
    ? config.data.filter(
        (row): row is { key: string; value: unknown } =>
          !!row && typeof row === "object" && typeof (row as { key?: unknown }).key === "string",
      )
    : [];
  const rankableByEntry = new Map<string, boolean>();

  for (const row of scores.data ?? []) {
    if (!row || typeof row !== "object") {
      continue;
    }

    const score = row as { season_entry_id?: unknown; rankable?: unknown };

    if (typeof score.season_entry_id === "string") {
      rankableByEntry.set(score.season_entry_id, score.rankable !== false);
    }
  }

  return {
    needsSql: false as const,
    needsCalendarSql,
    failed: false as const,
    seasons: (seasons.data ?? []).map(asSeason).filter((row): row is SeasonRow => row !== null),
    entries: (entries.data ?? [])
      .map((row) => asEntry(row, rankableByEntry))
      .filter((row): row is SeasonEntryRow => row !== null),
    config: parseSeasonConfig(configRows),
  };
}

export async function loadSeasonProfile(userId: string) {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("date_of_birth, is_pro")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const row = data as { date_of_birth?: unknown; is_pro?: unknown };
  return {
    dateOfBirth: typeof row.date_of_birth === "string" ? row.date_of_birth.slice(0, 10) : null,
    isPro: row.is_pro === true,
  };
}
