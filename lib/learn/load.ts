import "server-only";

import { resolveLearnSection } from "@/lib/learn/catalog";
import { actionHref, actionLabel, hasDraftWording } from "@/lib/learn/present";
import type { LearnArticle, LearnSource } from "@/lib/learn/types";
import { readPublicEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

type ArticleRow = {
  slug: string;
  title: string;
  section: string;
  body: string;
  key_number: string | null;
  bottom_line: string | null;
  minutes: number | null;
  sources: unknown;
  last_reviewed: string | null;
  reviewer_credit: string | null;
  action_type: string | null;
  action_target: string | null;
  published: boolean;
  content_review_status: string;
  content_review_label: string | null;
  conditions: { slug: string } | { slug: string }[] | null;
};

export async function loadLearnArticles(staff: boolean) {
  if (!readPublicEnv()) {
    return { articles: [] as LearnArticle[], failed: true };
  }

  const { supabase } = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select(
      "slug, title, section, body, key_number, bottom_line, minutes, sources, last_reviewed, reviewer_credit, action_type, action_target, published, content_review_status, content_review_label, conditions(slug)",
    )
    .order("title");

  if (error) {
    return { articles: [] as LearnArticle[], failed: true };
  }

  const articles = ((data ?? []) as ArticleRow[])
    .map(asArticle)
    .filter((article): article is LearnArticle => article !== null)
    .filter((article) => staff || !article.draft);

  return { articles, failed: false };
}

export async function loadLearnArticle(slug: string, staff: boolean) {
  const loaded = await loadLearnArticles(staff);
  return loaded.articles.find((article) => article.slug === slug) ?? null;
}

function asArticle(row: ArticleRow): LearnArticle | null {
  const section = resolveLearnSection(row.section, row.slug);

  if (!section || !row.slug || !row.title || !row.body) {
    return null;
  }

  const conditionRow = Array.isArray(row.conditions) ? row.conditions[0] : row.conditions;
  const condition =
    conditionRow?.slug === "blood_pressure" || conditionRow?.slug === "cholesterol" ? conditionRow.slug : null;
  const actionType = row.action_type === "start_mission" || row.action_type === "see_reviews" ? row.action_type : null;
  const reviewer = cleanCredit(row.reviewer_credit);
  const published =
    row.published === true &&
    row.content_review_status === "approved" &&
    !hasDraftWording(row.content_review_label) &&
    !hasDraftWording(row.title) &&
    !hasDraftWording(row.body) &&
    !hasDraftWording(row.key_number) &&
    !hasDraftWording(row.bottom_line) &&
    !hasDraftWording(reviewer);

  return {
    slug: row.slug,
    title: row.title,
    section,
    condition,
    body: row.body,
    keyNumber: row.key_number,
    bottomLine: row.bottom_line,
    minutes: typeof row.minutes === "number" ? row.minutes : null,
    sources: sourcesFrom(row.sources),
    lastReviewed: row.last_reviewed,
    reviewer,
    actionType,
    actionTarget: row.action_target,
    actionLabel: actionLabel(actionType, row.action_target),
    actionHref: actionHref(actionType, row.action_target),
    draft: !published,
  };
}

function cleanCredit(value: string | null) {
  const credit = value?.trim() ?? "";

  if (!credit || isPlaceholderCredit(credit)) {
    return null;
  }

  return credit;
}

function isPlaceholderCredit(value: string) {
  return /draft|sample|testing|placeholder|needs review/i.test(value);
}

function sourcesFrom(value: unknown): LearnSource[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }

    const row = item as { label?: unknown; url?: unknown };
    const url = typeof row.url === "string" ? row.url.trim() : "";

    if (!url.startsWith("https://")) {
      return [];
    }

    const label = typeof row.label === "string" && row.label.trim() ? row.label.trim() : url;
    return [{ label, url }];
  });
}
