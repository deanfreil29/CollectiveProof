import { Suspense, type ReactNode } from "react";

import { BottomNav } from "@/components/bottom-nav";
import { SiteBar } from "@/components/site-bar";

export function AppFrame({
  href,
  trailing,
  children,
}: {
  href: string;
  trailing: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteBar
        href={href}
        nav={
          <Suspense fallback={null}>
            <BottomNav />
          </Suspense>
        }
        trailing={trailing}
      />
      <main id="main" className="site shell-main">
        {children}
      </main>
    </div>
  );
}
