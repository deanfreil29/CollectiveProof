import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LdlHubPage, LdlValuePage } from "@/components/ldl/ldl-page";
import { getSessionState } from "@/lib/auth/session";
import {
  GUIDELINE_FULL,
  GUIDELINE_URL,
  LDL_UPDATED_ISO,
  hubBySlug,
  isLdlValue,
  pageDescription,
  pageTitle,
  staticParams,
} from "@/lib/ldl/evidence";
import { loadLdlCohort } from "@/lib/ldl/members";
import { shareMeta } from "@/lib/seo";
import { isLiveApp, siteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ value: string }>;
}): Promise<Metadata> {
  const { value } = await params;
  const hub = hubBySlug(value);
  const number = Number(value);
  const site = siteUrl();
  const index = isLiveApp();

  if (hub) {
    return shareMeta(`${hub.hubTitle} | Collective Proof`, hub.hubKicker, {
      path: `/ldl/${hub.slug}`,
      absoluteTitle: true,
      alternates: { canonical: `${site}/ldl/${hub.slug}` },
      robots: { index, follow: index },
    });
  }

  if (!isLdlValue(number)) {
    return shareMeta("LDL", "See what an LDL number means and what typically lowers it.", {
      robots: { index: false, follow: false },
    });
  }

  return shareMeta(pageTitle(number), pageDescription(number), {
    path: `/ldl/${number}`,
    absoluteTitle: true,
    alternates: { canonical: `${site}/ldl/${number}` },
    robots: { index, follow: index },
  });
}

export default async function LdlRoutePage({ params }: { params: Promise<{ value: string }> }) {
  const { value } = await params;
  const hub = hubBySlug(value);
  const session = await getSessionState();
  const signedIn = session.status === "ready";

  if (hub) {
    return (
      <>
        <LdlJsonLd
          url={`${siteUrl()}/ldl/${hub.slug}`}
          name={hub.hubTitle}
          description={hub.hubKicker}
        />
        <LdlHubPage hub={hub} />
      </>
    );
  }

  const number = Number(value);

  if (!isLdlValue(number)) {
    notFound();
  }

  const cohort = await loadLdlCohort(number);

  return (
    <>
      <LdlJsonLd
        url={`${siteUrl()}/ldl/${number}`}
        name={pageTitle(number)}
        description={pageDescription(number)}
      />
      <LdlValuePage value={number} signedIn={signedIn} cohort={cohort} />
    </>
  );
}

function LdlJsonLd({ url, name, description }: { url: string; name: string; description: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name,
    url,
    description,
    dateModified: LDL_UPDATED_ISO,
    isPartOf: {
      "@type": "WebSite",
      name: "Collective Proof",
      url: siteUrl(),
    },
    about: {
      "@type": "MedicalCondition",
      name: "LDL cholesterol",
    },
    citation: {
      "@type": "MedicalGuideline",
      name: GUIDELINE_FULL,
      url: GUIDELINE_URL,
    },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
