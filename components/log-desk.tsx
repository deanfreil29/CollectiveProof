"use client";

import { ReadingEntries } from "@/components/reading-entries";
import { ReadingForm } from "@/components/reading-form";
import { groupReadingEntries, type ReadingRow } from "@/lib/readings/entries";
import type { MemberMission } from "@/lib/missions/types";

export function LogDesk({
  enrollments,
  unitPreference,
  readings,
}: {
  enrollments: MemberMission[];
  unitPreference: "mg_dl" | "mmol_l";
  readings: ReadingRow[];
}) {
  const active = enrollments.filter((mission) => mission.status === "active");

  return (
    <div className="stack log-desk">
      <ReadingForm
        challenges={active.map((mission) => ({
          id: mission.id,
          name: mission.name,
          target: mission.target,
        }))}
        unitPreference={unitPreference}
      />
      <ReadingEntries title="Recent numbers" empty="No numbers yet." entries={groupReadingEntries(readings)} />
    </div>
  );
}
