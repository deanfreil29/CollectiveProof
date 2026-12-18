import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LearnArticleView } from "@/components/learn-article";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadLearnArticle } from "@/lib/learn/load";
import { shareMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const session = await getSessionState();
  const staff =
    session.status === "ready" && (session.profile.role === "admin" || session.profile.role === "moderator");
  const article = await loadLearnArticle(slug, staff);

  if (!article) {
    return shareMeta("Learn", "Short guides on diet, lifestyle, medications, and procedures.", { path: "/learn" });
  }

  return shareMeta(
    article.title,
    article.draft
      ? `${article.title} is a Collective Proof Learn guide.`
      : article.keyNumber || article.bottomLine || `${article.title} is a Collective Proof Learn guide.`,
    { path: `/learn/${slug}` },
  );
}

export default async function LearnArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await getSessionState();
  const staff =
    session.status === "ready" && (session.profile.role === "admin" || session.profile.role === "moderator");
  const article = await loadLearnArticle(slug, staff);

  if (!article) {
    notFound();
  }

  return (
    <div className="stack">
      <LearnArticleView article={article} signedIn={session.status === "ready"} />
      <MedicalDisclaimer />
    </div>
  );
}
