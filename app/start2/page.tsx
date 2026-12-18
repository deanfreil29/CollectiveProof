import type { Metadata } from "next";

import { OnboardingWizard } from "@/components/onboarding-wizard";
import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta(
  "Walkthrough preview",
  "Preview the Collective Proof onboarding walkthrough.",
  { robots: { index: false, follow: false } },
);

export default function StartPreviewPage() {
  return <OnboardingWizard guest />;
}
