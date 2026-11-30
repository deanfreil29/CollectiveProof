import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LearnArticleView } from "@/components/learn-article";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadLearnArticle } from "@/lib/learn/load";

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
    return { title: "Learn" };
  }

  return {
    title: article.title,
    description: article.draft ? undefined : article.keyNumber || article.bottomLine || article.title,
  };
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
