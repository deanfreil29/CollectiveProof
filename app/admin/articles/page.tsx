import type { Metadata } from "next";

import { ArticleEditor, DeskState } from "@/components/admin-desk";
import { loadStaff } from "@/lib/admin/load";
import { LEARN_SQL_MESSAGE } from "@/lib/learn/types";

export const metadata: Metadata = { title: "Learn articles" };

type Article = {
  id: string;
  title: string;
  section: string;
  body: string;
  credit: string;
  reviewed: string | null;
  published: boolean;
  keyNumber: string;
  bottomLine: string;
  minutes: number | null;
  sources: string;
  actionType: string;
  actionTarget: string;
  condition: string;
};

export default async function AdminArticlesPage() {
  const loaded = await loadStaff("staff_learn_articles");

  if (loaded.state !== "ready") {
    return <DeskState state={loaded.state} message={loaded.data.message} sqlMessage={LEARN_SQL_MESSAGE} />;
  }

  const articles = Array.isArray(loaded.data.articles) ? (loaded.data.articles as Article[]) : [];

  return (
    <div className="stack">
      <h1>Learn articles</h1>
      <ArticleEditor />
      {articles.map((article) => (
        <ArticleEditor key={article.id} article={article} />
      ))}
    </div>
  );
}
