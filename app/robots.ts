import type { MetadataRoute } from "next";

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
      ],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
