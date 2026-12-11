import { MarkerCalculator } from "@/components/markers/marker-calculator";
import { getSessionState } from "@/lib/auth/session";
import { GUIDELINE_FULL, GUIDELINE_URL, MARKER_UPDATED_ISO } from "@/lib/markers/shared";
import type { MarkerSpec } from "@/lib/markers/types";
import { loadLastLipid } from "@/lib/readings/load-lookup";
import { isLiveApp, siteUrl } from "@/lib/site";

export async function MarkerLookupPage({ spec }: { spec: MarkerSpec }) {
  const session = await getSessionState();
  const signedIn = session.status === "ready";
  const last = signedIn && spec.logMetric ? await loadLastLipid(spec.logMetric) : null;
  const site = siteUrl();
  const title = `${spec.titleGeneric} | Collective Proof`;
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: title,
    url: `${site}${spec.path}`,
    description: spec.description,
    dateModified: MARKER_UPDATED_ISO,
    isPartOf: { "@type": "WebSite", name: "Collective Proof", url: site },
    about: { "@type": "MedicalCondition", name: spec.jsonLdAbout },
    citation: { "@type": "MedicalGuideline", name: GUIDELINE_FULL, url: GUIDELINE_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <MarkerCalculator specId={spec.id} signedIn={signedIn} last={last} />
    </>
  );
}

export function markerMetadata(spec: MarkerSpec) {
  const index = isLiveApp();
  const site = siteUrl();

  return {
    title: { absolute: `${spec.titleGeneric} | Collective Proof` },
    description: spec.description,
    alternates: { canonical: `${site}${spec.path}` },
    robots: { index, follow: index },
  };
}
