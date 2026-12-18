import type { Metadata } from "next";

import { DeskState, GradeEditor } from "@/components/admin-desk";
import { loadStaff } from "@/lib/admin/load";
import { challengeName } from "@/lib/missions/names";

import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta("Challenges and grades", "Collective Proof admin: challenges and grades.");

type MissionGrade = {
  id: string;
  name: string;
  grade: string | null;
  note: string;
  public: boolean;
};

export default async function AdminMissionsPage() {
  const loaded = await loadStaff("staff_missions");

  if (loaded.state !== "ready") {
    return <DeskState state={loaded.state} message={loaded.data.message} />;
  }

  const missions = (Array.isArray(loaded.data.missions) ? (loaded.data.missions as MissionGrade[]) : []).map(
    (mission) => ({ ...mission, name: challengeName(mission.name) }),
  );

  return (
    <div className="stack">
      <h1>Challenges and science grades</h1>
      <p>Approving a grade shows the letter. It does not publish the draft instructions.</p>
      {missions.map((mission) => (
        <GradeEditor key={mission.id} mission={mission} />
      ))}
    </div>
  );
}
