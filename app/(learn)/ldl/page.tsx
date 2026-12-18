import type { Metadata } from "next";

import { LdlCalculator } from "@/components/ldl/ldl-calculator";
import { getSessionState } from "@/lib/auth/session";
import { EMPTY_LDL_COHORT } from "@/lib/ldl/cohort";
import { GUIDELINE_FULL, GUIDELINE_URL, LDL_UPDATED_ISO, isLdlValue } from "@/lib/ldl/evidence";
import { loadLdlCohort } from "@/lib/ldl/members";
import { loadLastLdl } from "@/lib/readings/load-lookup";
import { shareMeta } from "@/lib/seo";
import { isLiveApp, siteUrl } from "@/lib/site";

const TITLE = "LDL: what it means and what can lower it | Collective Proof";
const DESCRIPTION =
  "See what an LDL number means, how it compares with other adults, the guideline goals, and what typically lowers it. Enter your LDL to personalize the page.";

export async function generateMetadata(): Promise<Metadata> {
  const index = isLiveApp();

  return shareMeta(TITLE, DESCRIPTION, {
    path: "/ldl",
    absoluteTitle: true,
    alternates: { canonical: `${siteUrl()}/ldl` },
    robots: { index, follow: index },
  });
}

export default async function LdlLookupPage() {
  const session = await getSessionState();
  const signedIn = session.status === "ready";
  const last = signedIn ? await loadLastLdl() : null;
  const cohort = last && isLdlValue(last.value) ? await loadLdlCohort(last.value) : EMPTY_LDL_COHORT;
  const site = siteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: TITLE,
    url: `${site}/ldl`,
    description: DESCRIPTION,
    dateModified: LDL_UPDATED_ISO,
    isPartOf: { "@type": "WebSite", name: "Collective Proof", url: site },
    about: { "@type": "MedicalCondition", name: "LDL cholesterol" },
    citation: { "@type": "MedicalGuideline", name: GUIDELINE_FULL, url: GUIDELINE_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <LdlCalculator signedIn={signedIn} last={last} initialCohort={cohort} />
    </>
  );
}
