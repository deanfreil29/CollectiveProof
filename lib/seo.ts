import type { Metadata } from "next";

import { siteUrl } from "@/lib/site";

export function shareMeta(
  title: string,
  description: string,
  extra: Omit<Metadata, "title" | "description"> & {
    path?: string;
    absoluteTitle?: boolean;
  } = {},
): Metadata {
  const { path, absoluteTitle, openGraph, twitter, ...rest } = extra;
  const branded = /collective proof/i.test(title) ? title : `${title} · Collective Proof`;
  const url = path ? (path.startsWith("http") ? path : `${siteUrl()}${path}`) : undefined;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...rest,
    openGraph: {
      type: "website",
      siteName: "Collective Proof",
      title: branded,
      description,
      ...(url ? { url } : {}),
      ...openGraph,
    },
    twitter: {
      card: "summary_large_image",
      title: branded,
      description,
      ...twitter,
    },
  };
}
