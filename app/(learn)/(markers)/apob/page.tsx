import type { Metadata } from "next";

import { MarkerLookupPage, markerMetadata } from "@/components/markers/marker-lookup-page";
import { APOB_SPEC } from "@/lib/markers/apob";

export async function generateMetadata(): Promise<Metadata> {
  return markerMetadata(APOB_SPEC);
}

export default function ApobPage() {
  return <MarkerLookupPage spec={APOB_SPEC} />;
}
