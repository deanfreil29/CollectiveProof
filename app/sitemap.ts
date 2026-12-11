import type { MetadataRoute } from "next";

import { BP_HUBS, bpValues } from "@/lib/bp/evidence";
import { loadLearnArticles } from "@/lib/learn/load";
import { LDL_HUBS, ldlValues } from "@/lib/ldl/evidence";
import { siteUrl } from "@/lib/site";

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
  const ldlHubs = LDL_HUBS.map((hub) => ({
    url: `${site}/ldl/${hub.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  const ldlPages = ldlValues().map((value) => ({
    url: `${site}/ldl/${value}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));
  const bpHubs = BP_HUBS.map((hub) => ({
    url: `${site}/bp/${hub.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  const bpPages = bpValues().map((value) => ({
    url: `${site}/bp/${value}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [
    { url: `${site}/`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site}/reviews`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site}/learn`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site}/ldl`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/bp`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/tg`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/apob`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/hdl`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/lpa`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site}/terms`, changeFrequency: "yearly", priority: 0.3 },
    ...guides,
    ...ldlHubs,
    ...ldlPages,
    ...bpHubs,
    ...bpPages,
  ];
}
