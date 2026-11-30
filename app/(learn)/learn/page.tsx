import type { Metadata } from "next";

import { LearnBoard } from "@/components/learn-board";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadLearnArticles } from "@/lib/learn/load";

export const metadata: Metadata = {
  title: "Learn",
  description: "Short guides on blood pressure, cholesterol, challenges, medicines, and common myths.",
};

export default async function LearnPage() {
  const session = await getSessionState();
  const staff =
    session.status === "ready" && (session.profile.role === "admin" || session.profile.role === "moderator");
  const focus = session.status === "ready" ? session.profile.focus : null;
  const loaded = await loadLearnArticles(staff);

  return (
    <div className="stack">
      {loaded.failed ? (
        <p className="card">Guides could not be loaded. Refresh and try again.</p>
      ) : (
        <LearnBoard
          articles={loaded.articles}
          focus={focus}
          signedIn={session.status === "ready"}
          testing={process.env.NEXT_PUBLIC_APP_ENV !== "live"}
        />
      )}
      <MedicalDisclaimer />
    </div>
  );
}
