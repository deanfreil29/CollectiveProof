import type { Metadata } from "next";

import { SeasonHub } from "@/components/season-hub";
import { SqlPaste } from "@/components/sql-paste";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadSeasonBundle } from "@/lib/seasons/load";
import { utcToday } from "@/lib/seasons/rules";

export const metadata: Metadata = { title: "Seasons" };

export default async function SeasonsPage() {
  const session = await getSessionState();

  if (session.status !== "ready") {
    return null;
  }

  const bundle = await loadSeasonBundle();
  const closedText = bundle.config.registrationClosedText ?? "Registration closed when this season started.";

  return (
    <div className="stack">
      {bundle.needsSql ? <SqlPaste /> : null}
      {bundle.failed ? <p className="card">Seasons could not be loaded. Refresh and try again.</p> : null}
      {bundle.needsSql || bundle.failed ? null : (
        <SeasonHub
          seasons={bundle.seasons}
          entries={bundle.entries}
          admin={session.profile.role === "admin"}
          closedText={closedText}
          rankNote={bundle.config.tgDirectText}
          reviewLabel={bundle.config.reviewLabel}
          baselineDays={bundle.config.baselineDays}
          today={utcToday()}
        />
      )}
      <MedicalDisclaimer />
    </div>
  );
}
