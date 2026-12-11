import type { Metadata } from "next";

import { MarkerLookupPage, markerMetadata } from "@/components/markers/marker-lookup-page";
import { HDL_SPEC } from "@/lib/markers/hdl";

export async function generateMetadata(): Promise<Metadata> {
  return markerMetadata(HDL_SPEC);
}

export default function HdlPage() {
  return <MarkerLookupPage spec={HDL_SPEC} />;
}
