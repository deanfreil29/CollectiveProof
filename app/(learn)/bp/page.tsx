import type { Metadata } from "next";

import { BpCalculator } from "@/components/bp/bp-calculator";
import { getSessionState } from "@/lib/auth/session";
import { EMPTY_BP_COHORT } from "@/lib/bp/cohort";
import {
  BP_UPDATED_ISO,
  GUIDELINE_FULL,
  GUIDELINE_URL,
  isBpDiastolic,
  isBpValue,
} from "@/lib/bp/evidence";
import { loadBpCohort } from "@/lib/bp/members";
import { loadLastBp } from "@/lib/readings/load-lookup";
import { shareMeta } from "@/lib/seo";
import { isLiveApp, siteUrl } from "@/lib/site";

const TITLE = "Blood pressure: what it means and what can lower it | Collective Proof";
const DESCRIPTION =
  "See what a blood pressure reading means, how the top number compares with other adults, the guideline goals, and what typically lowers it. Enter your reading to personalize the page.";

export async function generateMetadata(): Promise<Metadata> {
  const index = isLiveApp();

  return shareMeta(TITLE, DESCRIPTION, {
    path: "/bp",
    absoluteTitle: true,
    alternates: { canonical: `${siteUrl()}/bp` },
    robots: { index, follow: index },
  });
}

export default async function BpLookupPage() {
  const session = await getSessionState();
  const signedIn = session.status === "ready";
  const last = signedIn ? await loadLastBp() : null;
  const cohort =
    last && isBpValue(last.systolic) && isBpDiastolic(last.diastolic)
      ? await loadBpCohort(last.systolic)
      : EMPTY_BP_COHORT;
  const site = siteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: TITLE,
    url: `${site}/bp`,
    description: DESCRIPTION,
    dateModified: BP_UPDATED_ISO,
    isPartOf: { "@type": "WebSite", name: "Collective Proof", url: site },
    about: { "@type": "MedicalCondition", name: "Hypertension" },
    citation: { "@type": "MedicalGuideline", name: GUIDELINE_FULL, url: GUIDELINE_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <BpCalculator signedIn={signedIn} last={last} initialCohort={cohort} />
    </>
  );
}
