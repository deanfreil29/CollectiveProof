import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { SEASONS_VISIBLE } from "@/lib/seasons/visible";

export default function SeasonsLayout({ children }: { children: ReactNode }) {
  if (!SEASONS_VISIBLE) {
    notFound();
  }

  return children;
}
