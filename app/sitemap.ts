import type { MetadataRoute } from "next";

import { loadLearnArticles } from "@/lib/learn/load";

function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }

  return process.env.NEXT_PUBLIC_APP_ENV === "live" ? "https://collectiveproof.com" : "http://localhost:3000";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = siteUrl();
  const loaded = await loadLearnArticles(false);
  const guides = loaded.articles
    .filter((article) => !article.draft)
    .map((article) => ({
      url: `${site}/learn/${article.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  return [{ url: `${site}/learn`, changeFrequency: "weekly", priority: 0.8 }, ...guides];
}
