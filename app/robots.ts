import type { MetadataRoute } from "next";

import { SEASONS_VISIBLE } from "@/lib/seasons/visible";
import { isLiveApp, siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!isLiveApp()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api",
        "/login",
        "/signup",
        "/start",
        "/start2",
        "/onboarding",
        "/reset-password",
        "/settings",
        ...(SEASONS_VISIBLE ? [] : ["/seasons"]),
      ],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
