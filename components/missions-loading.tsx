"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { CatalogSkeleton } from "@/components/page-skeletons";

function MissionsLoadingView() {
  const view = useSearchParams().get("view");

  if (view === "find") {
    return <CatalogSkeleton />;
  }

  return <DashboardSkeleton />;
}

export function MissionsLoading() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <MissionsLoadingView />
    </Suspense>
  );
}
