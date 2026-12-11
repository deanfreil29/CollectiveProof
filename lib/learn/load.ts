import "server-only";

import { resolveLearnSection, retiredLearnSlugs } from "@/lib/learn/catalog";
import { allGuides, guideForSlug } from "@/lib/learn/guides";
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
    .filter((article) => !retiredLearnSlugs.has(article.slug))
    .filter((article) => staff || !article.draft || Boolean(guideForSlug(article.slug)));

  const have = new Set(articles.map((article) => article.slug));

  for (const guide of allGuides()) {
    if (!have.has(guide.slug)) {
      const extra = articleFromGuide(guide.slug);

      if (extra) {
        articles.push(extra);
      }
    }
  }

  return { articles, failed: false };
}

function articleFromGuide(slug: string): LearnArticle | null {
  const guide = guideForSlug(slug);

  if (!guide) {
    return null;
  }

  return {
    slug: guide.slug,
    title: guide.title,
    section: guide.section,
    condition: guide.condition,
    body: guide.meaning.join("\n\n"),
    keyNumber: [guide.heroValue, guide.heroUnit].filter(Boolean).join(" ") || null,
    bottomLine: guide.meaning[0] ?? guide.title,
    minutes: 8,
    sources: guide.sources,
    lastReviewed: null,
    reviewer: null,
    actionType: guide.actionType,
    actionTarget: guide.actionTarget,
    actionLabel: actionLabel(guide.actionType, guide.actionTarget),
    actionHref: actionHref(guide.actionType, guide.actionTarget),
    draft: false,
  };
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

  const guide = guideForSlug(row.slug);
  const conditionRow = Array.isArray(row.conditions) ? row.conditions[0] : row.conditions;
  const condition =
    guide?.condition ??
    (conditionRow?.slug === "blood_pressure" || conditionRow?.slug === "cholesterol" ? conditionRow.slug : null);
  const actionType =
    guide?.actionType ??
    (row.action_type === "start_mission" || row.action_type === "see_reviews" ? row.action_type : null);
  const actionTarget = guide ? guide.actionTarget : row.action_target;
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
    title: guide?.title ?? row.title,
    section: guide?.section ?? section,
    condition,
    body: row.body,
    keyNumber: row.key_number,
    bottomLine: row.bottom_line,
    minutes: typeof row.minutes === "number" ? row.minutes : null,
    sources: sourcesFrom(row.sources),
    lastReviewed: row.last_reviewed,
    reviewer,
    actionType,
    actionTarget,
    actionLabel: actionLabel(actionType, actionTarget),
    actionHref: actionHref(actionType, actionTarget),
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
