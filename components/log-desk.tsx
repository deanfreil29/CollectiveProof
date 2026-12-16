"use client";

import { ReadingForm } from "@/components/reading-form";
import type { MemberMission } from "@/lib/missions/types";

export function LogDesk({
  enrollments,
  unitPreference,
  keepPrivateDefault = false,
}: {
  enrollments: MemberMission[];
  unitPreference: "mg_dl" | "mmol_l";
  keepPrivateDefault?: boolean;
}) {
  const active = enrollments.filter((mission) => mission.status === "active");

  return (
    <ReadingForm
      challenges={active.map((mission) => ({
        id: mission.id,
        name: mission.name,
        target: mission.target,
      }))}
      unitPreference={unitPreference}
      keepPrivateDefault={keepPrivateDefault}
    />
  );
}
