"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { BookIcon, ChallengeIcon, DashboardIcon, ProofBoardIcon, SeasonIcon } from "@/components/icons";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";

const tabs = [
  { href: "/missions", label: "Dashboard", icon: DashboardIcon, id: "dashboard" },
  { href: "/missions?view=find", label: "Find Challenges", icon: ChallengeIcon, id: "missions" },
  { href: "/seasons", label: "Seasons", icon: SeasonIcon, id: "seasons" },
  { href: "/reviews", label: "Proof Board", icon: ProofBoardIcon, id: "reviews" },
  { href: "/learn", label: "Learn", icon: BookIcon, id: "learn" },
].filter((tab) => SEASONS_VISIBLE || tab.id !== "seasons");

export function BottomNav() {
  const pathname = usePathname();
  const params = useSearchParams();
  const finding = pathname === "/missions" && (params.get("view") === "find" || params.get("view") === "local");

  return (
    <nav className="nav-bar" aria-label="Primary">
      {tabs.map((tab) => {
        const active =
          tab.id === "dashboard"
            ? pathname === "/missions" && !finding
            : tab.id === "missions"
              ? finding || (pathname.startsWith("/missions/") && !pathname.startsWith("/missions/log"))
              : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        const Icon = tab.icon;

        return (
          <Link
            key={tab.id}
            href={tab.href}
            className="nav-link"
            aria-current={active ? "page" : undefined}
          >
            <Icon />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
