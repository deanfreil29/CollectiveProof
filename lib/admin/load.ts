import "server-only";

import { missingPhase4Sql } from "@/lib/experiments/call";
import { missingPublicEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function loadStaff(name: string, args: Record<string, unknown> = {}) {
  if (missingPublicEnv().length > 0) {
    return {
      state: "error" as const,
      data: { message: "Supabase is not configured" },
    };
  }

  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc(name, args);
  const body = (data ?? {}) as Record<string, unknown> & {
    ok?: boolean;
    code?: string;
    message?: string;
  };

  if (missingPhase4Sql(error) || error?.code === "42501") {
    return { state: "sql" as const, data: { ...body, message: body.message || error?.message } };
  }

  if (error || body.ok === false) {
    return {
      state: body.code === "forbidden" ? ("forbidden" as const) : ("error" as const),
      data: {
        ...body,
        message: body.message || error?.message || "This page could not be loaded.",
      },
    };
  }

  return { state: "ready" as const, data: body };
}

type StaffArticle = {
  id: string;
  title: string;
  section: string;
  body: string;
  credit: string;
  reviewed: string | null;
  published: boolean;
  keyNumber: string;
  bottomLine: string;
  minutes: number | null;
  sources: string;
  actionType: string;
  actionTarget: string;
  condition: string;
};

export async function loadStaffArticles() {
  const loaded = await loadStaff("staff_learn_articles");

  if (loaded.state === "ready" && Array.isArray(loaded.data.articles)) {
    return loaded;
  }

  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select(
      "id, title, section, body, reviewer_credit, last_reviewed, published, key_number, bottom_line, minutes, sources, action_type, action_target, conditions(slug)",
    )
    .order("updated_at", { ascending: false });

  if (error) {
    return loaded;
  }

  return {
    state: "ready" as const,
    data: {
      ok: true,
      articles: ((data ?? []) as Record<string, unknown>[])
        .map(asStaffArticle)
        .filter((article): article is StaffArticle => article !== null),
    },
  };
}

function asStaffArticle(row: Record<string, unknown>): StaffArticle | null {
  if (typeof row.id !== "string" || typeof row.title !== "string" || typeof row.body !== "string") {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    section: typeof row.section === "string" ? row.section : "diet",
    body: row.body,
    credit: typeof row.reviewer_credit === "string" ? row.reviewer_credit : "",
    reviewed: typeof row.last_reviewed === "string" ? row.last_reviewed : null,
    published: row.published === true,
    keyNumber: typeof row.key_number === "string" ? row.key_number : "",
    bottomLine: typeof row.bottom_line === "string" ? row.bottom_line : "",
    minutes: typeof row.minutes === "number" ? row.minutes : null,
    sources: asSourceLines(row.sources),
    actionType: typeof row.action_type === "string" ? row.action_type : "",
    actionTarget: typeof row.action_target === "string" ? row.action_target : "",
    condition: conditionSlug(row.conditions),
  };
}

function asSourceLines(value: unknown) {
  if (typeof value === "string") {
    return value;
  }

  if (!Array.isArray(value)) {
    return "";
  }

  return value
    .map((source) => {
      if (!source || typeof source !== "object") {
        return "";
      }

      const row = source as { label?: unknown; url?: unknown };
      const url = typeof row.url === "string" ? row.url : "";
      const label = typeof row.label === "string" ? row.label : "";

      if (!url && !label) {
        return "";
      }

      if (!label || label === url) {
        return url;
      }

      return `${label} | ${url}`;
    })
    .filter(Boolean)
    .join("\n");
}

function conditionSlug(value: unknown) {
  const row = Array.isArray(value) ? value[0] : value;

  if (row && typeof row === "object" && typeof (row as { slug?: unknown }).slug === "string") {
    return (row as { slug: string }).slug;
  }

  return "both";
}
