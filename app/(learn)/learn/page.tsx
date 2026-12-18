import { Suspense } from "react";
import type { Metadata } from "next";

import { LearnBoard } from "@/components/learn-board";
import { LearnBoardSkeleton } from "@/components/page-skeletons";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadLearnArticles } from "@/lib/learn/load";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Learn",
  "Short guides on diet, lifestyle, medications, and procedures.",
  { path: "/learn" },
);

export default function LearnPage() {
  return (
    <Suspense fallback={<LearnBoardSkeleton />}>
      <LearnBody />
    </Suspense>
  );
}

async function LearnBody() {
  const session = await getSessionState();
  const staff =
    session.status === "ready" && (session.profile.role === "admin" || session.profile.role === "moderator");
  const focus = session.status === "ready" ? session.profile.focus : null;
  const loaded =
    session.status === "unconfigured"
      ? { articles: [], failed: false }
      : await loadLearnArticles(staff);

  return (
    <div className="stack learn-page">
      {loaded.failed ? (
        <p className="card">Guides could not be loaded. Refresh and try again.</p>
      ) : (
        <LearnBoard articles={loaded.articles} focus={focus} />
      )}
      <MedicalDisclaimer />
    </div>
  );
}
