import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

import { AdminNav } from "@/components/admin-desk";
import { getSessionState, redirectFor } from "@/lib/auth/session";
import { PHASE4_SQL_MESSAGE } from "@/lib/experiments/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSessionState();
  redirectFor(session, "app");

  if (session.status !== "ready" || session.profile.suspended_at) {
    return null;
  }

  const role = session.profile.role;
  const staff = role === "admin" || role === "moderator";

  if (!staff) {
    const testing = process.env.NEXT_PUBLIC_APP_ENV !== "live";

    return (
      <main id="main" className="site admin-page stack">
        <h1 className="page-title">Review desk</h1>
        <p>This page is for reviewers.</p>
        {testing ? <p>{PHASE4_SQL_MESSAGE}</p> : null}
        <Link className="btn-secondary" href="/missions">
          Back to challenges
        </Link>
      </main>
    );
  }

  const links = [
    { href: "/admin", label: "Review queue" },
    { href: "/admin/flags", label: "Flags" },
  ];

  if (role === "admin") {
    links.push(
      { href: "/admin/missions", label: "Challenges" },
      { href: "/admin/seasons", label: "Seasons" },
      { href: "/admin/articles", label: "Learn articles" },
      { href: "/admin/products", label: "Affiliate products" },
      { href: "/admin/members", label: "Members" },
      { href: "/admin/metrics", label: "Metrics" },
    );
  }

  return (
    <div className="admin-shell">
      <aside className="stack">
        <p className="page-title">Review desk</p>
        <AdminNav links={links} />
      </aside>
      <main id="main" className="stack">
        {children}
      </main>
    </div>
  );
}
