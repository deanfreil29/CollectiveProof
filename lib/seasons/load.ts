import "server-only";

import { parseSeasonConfig, emptySeasonConfig } from "@/lib/seasons/config";
import {
  missingCalendarSeasonSql,
  missingSeasonFullSql,
  missingSeasonSql,
  type SeasonAward,
  type SeasonBoard,
  type SeasonBoardRow,
  type SeasonCohort,
  type SeasonCondition,
  type SeasonConditionBoard,
  type SeasonEntryRow,
  type SeasonEntryStatus,
  type SeasonMarker,
  type SeasonMine,
  type SeasonPointsRow,
  type SeasonRow,
} from "@/lib/seasons/types";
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

export async function loadSeasonBundle(options?: { publicOnly?: boolean; skipEnsure?: boolean }) {
  const publicOnly = options?.publicOnly === true;
  const skipEnsure = publicOnly || options?.skipEnsure === true;
  const { supabase } = await createClient();
  const ensured = skipEnsure ? { error: null } : await supabase.rpc("ensure_calendar_seasons");
  const needsCalendarSql = skipEnsure ? false : missingCalendarSeasonSql(ensured.error);
  const [seasons, entries, config, scores] = await Promise.all([
    supabase
      .from("seasons")
      .select(
        "id, slug, name, registration_opens, starts_on, ends_on, ldl_finish_window_start, ldl_finish_window_end, official_results_on",
      )
      .order("starts_on", { ascending: true }),
    publicOnly
      ? Promise.resolve({ data: [] as { id: string; season_id: string; condition: string; bib_number: number }[], error: null })
      : supabase.from("season_entries").select("id, season_id, condition, bib_number"),
    supabase.from("season_config").select("key, value"),
    publicOnly
      ? Promise.resolve({ data: [] as { season_entry_id: string; rankable: boolean }[], error: null })
      : supabase.from("season_scores").select("season_entry_id, rankable"),
  ]);
  const error = seasons.error ?? entries.error ?? config.error ?? scores.error;
  const denied =
    publicOnly &&
    Boolean(
      [seasons.error, config.error].some(
        (item) => item?.code === "42501" || /permission denied/i.test(item?.message ?? ""),
      ),
    );

  if (missingSeasonSql(error) || denied) {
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

function record(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function num(value: unknown) {
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
}

function str(value: unknown) {
  return typeof value === "string" && value ? value : null;
}

function list(value: unknown) {
  return Array.isArray(value) ? value.map(record) : [];
}

function asCondition(value: unknown): SeasonCondition | null {
  return value === "cholesterol" || value === "blood_pressure" ? value : null;
}

function asMarker(value: unknown): SeasonMarker {
  return value === "apob" || value === "bp" ? value : "ldl";
}

const STATUSES: SeasonEntryStatus[] = ["placed", "no_baseline", "no_finish", "not_rankable", "outlier_review"];

function asMine(row: Record<string, unknown>): SeasonMine | null {
  const condition = asCondition(row.condition);
  const bibNumber = num(row.bibNumber);

  if (!condition || typeof row.entryId !== "string" || bibNumber === null) {
    return null;
  }

  return {
    entryId: row.entryId,
    condition,
    marker: asMarker(row.marker),
    bibNumber,
    baseline: num(row.baseline),
    baselineDiastolic: num(row.baselineDiastolic),
    baselineDays: num(row.baselineDays),
    latest: num(row.latest),
    latestDiastolic: num(row.latestDiastolic),
    latestDays: num(row.latestDays),
    latestOn: str(row.latestOn),
    official: row.official === true,
    linkedFinish: row.linkedFinish === true,
    dropAbs: num(row.dropAbs),
    dropPct: num(row.dropPct),
    tierLabel: str(row.tierLabel),
    status: STATUSES.includes(row.status as SeasonEntryStatus) ? (row.status as SeasonEntryStatus) : "no_finish",
    cohortKey: str(row.cohortKey),
    cohortLabel: str(row.cohortLabel),
    rank: num(row.rank),
    cohortRank: num(row.cohortRank),
    placedCount: num(row.placedCount) ?? 0,
    cohortSize: num(row.cohortSize) ?? 0,
  };
}

function asAward(row: Record<string, unknown>): SeasonAward | null {
  const dropPct = num(row.dropPct);
  const bibNumber = num(row.bibNumber);

  if (typeof row.username !== "string" || dropPct === null || bibNumber === null) {
    return null;
  }

  return {
    cohortKey: str(row.cohortKey),
    username: row.username,
    bibNumber,
    dropPct,
    official: row.official === true,
    isMe: row.isMe === true,
  };
}

function asBoard(row: Record<string, unknown>): SeasonConditionBoard | null {
  const condition = asCondition(row.condition);

  if (!condition) {
    return null;
  }

  const rows = list(row.rows).flatMap((item): SeasonBoardRow[] => {
    const rank = num(item.rank);
    const bibNumber = num(item.bibNumber);

    if (rank === null || bibNumber === null || typeof item.username !== "string") {
      return [];
    }

    return [
      {
        rank,
        cohortRank: num(item.cohortRank),
        username: item.username,
        bibNumber,
        tierLabel: str(item.tierLabel),
        dropPct: num(item.dropPct),
        cohortKey: str(item.cohortKey),
        official: item.official === true,
        isMe: item.isMe === true,
      },
    ];
  });
  const cohorts = list(row.cohorts).flatMap((item): SeasonCohort[] =>
    typeof item.key === "string" && typeof item.label === "string"
      ? [{ key: item.key, label: item.label, size: num(item.size) ?? 0, shown: item.shown === true }]
      : [],
  );

  return {
    condition,
    entrants: num(row.entrants) ?? 0,
    placed: num(row.placed) ?? 0,
    rows,
    cohorts,
    award: row.award ? asAward(record(row.award)) : null,
    cohortAwards: list(row.cohortAwards)
      .map(asAward)
      .filter((item): item is SeasonAward => item !== null),
  };
}

export type SeasonBoardResult =
  | { state: "ready"; board: SeasonBoard }
  | { state: "sql" }
  | { state: "missing"; message: string }
  | { state: "error" };

export async function loadSeasonBoard(slug: string): Promise<SeasonBoardResult> {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("season_board", { p_slug: slug });

  if (error) {
    return missingSeasonFullSql(error) || missingSeasonSql(error) ? { state: "sql" } : { state: "error" };
  }

  const body = record(data);

  if (body.ok !== true) {
    return { state: "missing", message: str(body.message) ?? "That season is not on the list." };
  }

  return {
    state: "ready",
    board: {
      participant: body.participant === true,
      canView: body.canView === true,
      today: str(body.today) ?? "",
      final: body.final === true,
      minDivisionSize: num(body.minDivisionSize) ?? 10,
      bpBaselineDays: num(body.bpBaselineDays) ?? 7,
      bpFinishDays: num(body.bpFinishDays) ?? 7,
      bpMinDays: num(body.bpMinDays) ?? 3,
      mine: list(body.mine)
        .map(asMine)
        .filter((item): item is SeasonMine => item !== null),
      boards: list(body.boards)
        .map(asBoard)
        .filter((item): item is SeasonConditionBoard => item !== null),
      points: list(body.points).flatMap((item): SeasonPointsRow[] =>
        typeof item.username === "string"
          ? [
              {
                username: item.username,
                score: num(item.score) ?? 0,
                isMe: item.isMe === true,
                cholesterolCohort: str(item.cholesterolCohort),
                bpCohort: str(item.bpCohort),
              },
            ]
          : [],
      ),
    },
  };
}

export type SeasonStaffReview = {
  entryId: string;
  seasonName: string;
  username: string;
  bibNumber: number;
  marker: SeasonMarker;
  baseline: number | null;
  latest: number | null;
  dropPct: number | null;
  onMeds: boolean;
};

export type SeasonStaffView =
  | {
      state: "ready";
      counts: Record<string, { cholesterol: number; bloodPressure: number }>;
      reviews: SeasonStaffReview[];
    }
  | { state: "sql" }
  | { state: "error" };

export async function loadSeasonStaffView(): Promise<SeasonStaffView> {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("staff_season_reviews");

  if (error) {
    return missingSeasonFullSql(error) ? { state: "sql" } : { state: "error" };
  }

  const body = record(data);

  if (body.ok !== true) {
    return { state: "error" };
  }

  return {
    state: "ready",
    counts: Object.fromEntries(
      list(body.seasons).flatMap((item) =>
        typeof item.seasonId === "string"
          ? [[item.seasonId, { cholesterol: num(item.cholesterol) ?? 0, bloodPressure: num(item.bloodPressure) ?? 0 }]]
          : [],
      ),
    ),
    reviews: list(body.reviews).flatMap((item): SeasonStaffReview[] =>
      typeof item.entryId === "string" && typeof item.username === "string"
        ? [
            {
              entryId: item.entryId,
              seasonName: str(item.seasonName) ?? "",
              username: item.username,
              bibNumber: num(item.bibNumber) ?? 0,
              marker: item.marker === "apob" ? "apob" : item.marker === "bp" ? "bp" : "ldl",
              baseline: num(item.baseline),
              latest: num(item.latest),
              dropPct: num(item.dropPct),
              onMeds: item.onMeds === true,
            },
          ]
        : [],
    ),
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
