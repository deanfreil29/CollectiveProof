import type { Metadata } from "next";

import { MarkerLookupPage, markerMetadata } from "@/components/markers/marker-lookup-page";
import { TG_SPEC } from "@/lib/markers/tg";

export async function generateMetadata(): Promise<Metadata> {
  return markerMetadata(TG_SPEC);
}

export default function TgPage() {
  return <MarkerLookupPage spec={TG_SPEC} />;
}
