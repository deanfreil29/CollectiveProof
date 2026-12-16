import "server-only";

import { createClient } from "@/lib/supabase/server";

type Query<T> = PromiseLike<{ data: T[] | null; error: { message?: string } | null }>;

type Named = { name?: string | null; slug?: string | null };

export async function exportMemberData(username: string) {
  const { supabase } = await createClient();

  const [readings, enrollments, ratings, notes] = await Promise.all([
    collect(
      supabase
        .from("readings")
        .select("metric, metric_label, value, unit, measured_at, entered_at, keep_private, link_mode")
        .order("measured_at", { ascending: false }),
    ),
    collect(
      supabase
        .from("enrollments")
        .select("status, started_at, ended_at, private_plan, missions(name, slug), daily_logs(log_date, done)")
        .order("started_at", { ascending: false }),
    ),
    collect(
      supabase
        .from("ratings")
        .select("stars, review_text, verified_numbers, medication_changed, created_at")
        .order("created_at", { ascending: false }),
    ),
    collect(
      supabase
        .from("challenge_posts")
        .select("kind, body, created_at, missions(name, slug)")
        .order("created_at", { ascending: false }),
    ),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    username,
    readings: readings.map((row) => ({
      metric: row.metric,
      label: row.metric_label ?? null,
      value: row.value,
      unit: row.unit,
      measuredAt: row.measured_at,
      enteredAt: row.entered_at,
      private: row.keep_private === true || row.link_mode === "private",
    })),
    challenges: enrollments.map((row) => {
      const mission = first(row.missions);
      return {
        name: mission?.name ?? null,
        slug: mission?.slug ?? null,
        status: row.status,
        startedAt: row.started_at,
        endedAt: row.ended_at ?? null,
        plan: typeof row.private_plan === "string" ? row.private_plan : null,
        days: Array.isArray(row.daily_logs)
          ? row.daily_logs.map((day) => ({ date: day.log_date, done: day.done === true }))
          : [],
      };
    }),
    reviews: ratings.map((row) => ({
      stars: row.stars,
      text: row.review_text ?? null,
      verifiedNumbers: row.verified_numbers === true,
      medicationChanged: row.medication_changed ?? null,
      createdAt: row.created_at,
    })),
    notes: notes.map((row) => {
      const mission = first(row.missions);
      return {
        kind: row.kind,
        body: row.body,
        createdAt: row.created_at,
        challenge: mission?.name ?? null,
      };
    }),
  };
}

async function collect<T>(query: Query<T>) {
  const { data, error } = await query;
  if (error || !data) {
    return [] as T[];
  }
  return data;
}

function first(value: Named | Named[] | null | undefined): Named | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value ?? null;
}
