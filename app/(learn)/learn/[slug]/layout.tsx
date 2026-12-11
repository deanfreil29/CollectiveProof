import type { ReactNode } from "react";

import { valuePageSerif } from "@/lib/fonts";

export default function LearnArticleLayout({ children }: { children: ReactNode }) {
  return <div className={valuePageSerif.variable}>{children}</div>;
}
