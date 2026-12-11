export function markerHubForArticle(article: {
  slug: string;
  condition: "blood_pressure" | "cholesterol" | null;
}): { href: string; label: string } | null {
  if (/apob/.test(article.slug)) {
    return { href: "/apob", label: "the ApoB page" };
  }

  if (/triglyceride|\btg-/.test(article.slug)) {
    return { href: "/tg", label: "the triglycerides page" };
  }

  if (/\bhdl\b|hdl-/.test(article.slug)) {
    return { href: "/hdl", label: "the HDL page" };
  }

  if (/lipoprotein|lp-a|\blpa\b/.test(article.slug)) {
    return { href: "/lpa", label: "the Lp(a) page" };
  }

  return null;
}
