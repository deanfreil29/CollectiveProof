import type { ReactNode } from "react";

import { valuePageSerif } from "@/lib/fonts";

export default function BpLayout({ children }: { children: ReactNode }) {
  return <div className={valuePageSerif.variable}>{children}</div>;
}
