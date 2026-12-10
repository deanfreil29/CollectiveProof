import "server-only";

import { createClient } from "@/lib/supabase/server";

import type { ReadingRow } from "@/lib/readings/entries";

export async function loadOwnReadings() {
  const { supabase } = await createClient();
  const withPrivacy = await supabase
    .from("readings")
    .select("id, metric, value, unit, measured_at, entered_at, enrollment_id, link_mode, keep_private")
    .order("measured_at", { ascending: false })
    .limit(200);

  if (!withPrivacy.error) {
    return (withPrivacy.data ?? []) as ReadingRow[];
  }

  const withMode = await supabase
    .from("readings")
    .select("id, metric, value, unit, measured_at, entered_at, enrollment_id, link_mode")
    .order("measured_at", { ascending: false })
    .limit(200);

  if (!withMode.error) {
    return (withMode.data ?? []) as ReadingRow[];
  }

  const plain = await supabase
    .from("readings")
    .select("id, metric, value, unit, measured_at, entered_at, enrollment_id")
    .order("measured_at", { ascending: false })
    .limit(200);

  return (plain.data ?? []) as ReadingRow[];
}

export async function loadLinkedReadingIds(enrollmentId: string) {
  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("reading_enrollments")
    .select("reading_id")
    .eq("enrollment_id", enrollmentId);

  if (error || !data) {
    return new Set<string>();
  }

  return new Set(data.map((row) => String(row.reading_id)));
}
