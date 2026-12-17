export function isReviewableEnrollment(enrollment: { status: string }) {
  return enrollment.status === "completed" || enrollment.status === "ended_early";
}

export function reviewAccessForMission(
  enrollments: { missionId?: string; slug: string; status: string }[],
  mission: { id: string; slug: string },
) {
  const mine = enrollments.filter((row) => row.slug === mission.slug || row.missionId === mission.id);

  if (mine.some((row) => isReviewableEnrollment(row))) {
    return "reviewable" as const;
  }

  if (mine.some((row) => row.status === "active")) {
    return "active" as const;
  }

  return "none" as const;
}

export type ReviewAccess = ReturnType<typeof reviewAccessForMission>;
