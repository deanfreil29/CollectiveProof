import type { Metadata } from "next";

import { MarkerLookupPage, markerMetadata } from "@/components/markers/marker-lookup-page";
import { LPA_SPEC } from "@/lib/markers/lpa";

export async function generateMetadata(): Promise<Metadata> {
  return markerMetadata(LPA_SPEC);
}

export default function LpaPage() {
  return <MarkerLookupPage spec={LPA_SPEC} />;
}
