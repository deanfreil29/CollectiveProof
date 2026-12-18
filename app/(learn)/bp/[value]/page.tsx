import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BpHubPage, BpValuePage } from "@/components/bp/bp-page";
import { getSessionState } from "@/lib/auth/session";
import {
  BP_UPDATED_ISO,
  GUIDELINE_FULL,
  GUIDELINE_URL,
  bpHubBySlug,
  bpPageDescription,
  bpPageTitle,
  bpStaticParams,
  isBpValue,
} from "@/lib/bp/evidence";
import { loadBpCohort } from "@/lib/bp/members";
import { shareMeta } from "@/lib/seo";
import { isLiveApp, siteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return bpStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ value: string }>;
}): Promise<Metadata> {
  const { value } = await params;
  const hub = bpHubBySlug(value);
  const number = Number(value);
  const site = siteUrl();
  const index = isLiveApp();

  if (hub) {
    return shareMeta(`${hub.hubTitle} | Collective Proof`, hub.hubKicker, {
      path: `/bp/${hub.slug}`,
      absoluteTitle: true,
      alternates: { canonical: `${site}/bp/${hub.slug}` },
      robots: { index, follow: index },
    });
  }

  if (!isBpValue(number)) {
    return shareMeta("Blood pressure", "See what a blood pressure reading means and what typically lowers it.", {
      robots: { index: false, follow: false },
    });
  }

  return shareMeta(bpPageTitle(number), bpPageDescription(number), {
    path: `/bp/${number}`,
    absoluteTitle: true,
    alternates: { canonical: `${site}/bp/${number}` },
    robots: { index, follow: index },
  });
}

export default async function BpRoutePage({ params }: { params: Promise<{ value: string }> }) {
  const { value } = await params;
  const hub = bpHubBySlug(value);
  const session = await getSessionState();
  const signedIn = session.status === "ready";

  if (hub) {
    return (
      <>
        <BpJsonLd url={`${siteUrl()}/bp/${hub.slug}`} name={hub.hubTitle} description={hub.hubKicker} />
        <BpHubPage hub={hub} />
      </>
    );
  }

  const number = Number(value);

  if (!isBpValue(number)) {
    notFound();
  }

  const cohort = await loadBpCohort(number);

  return (
    <>
      <BpJsonLd url={`${siteUrl()}/bp/${number}`} name={bpPageTitle(number)} description={bpPageDescription(number)} />
      <BpValuePage value={number} signedIn={signedIn} cohort={cohort} />
    </>
  );
}

function BpJsonLd({ url, name, description }: { url: string; name: string; description: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name,
    url,
    description,
    dateModified: BP_UPDATED_ISO,
    isPartOf: {
      "@type": "WebSite",
      name: "Collective Proof",
      url: siteUrl(),
    },
    about: {
      "@type": "MedicalCondition",
      name: "Hypertension",
    },
    citation: {
      "@type": "MedicalGuideline",
      name: GUIDELINE_FULL,
      url: GUIDELINE_URL,
    },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
