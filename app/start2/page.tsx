import type { Metadata } from "next";

import { OnboardingWizard } from "@/components/onboarding-wizard";

export const metadata: Metadata = { title: "Walkthrough preview", robots: { index: false, follow: false } };

export default function StartPreviewPage() {
  return <OnboardingWizard guest />;
}
