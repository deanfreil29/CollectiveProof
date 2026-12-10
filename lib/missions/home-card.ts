import { challengeCheckInCta } from "@/lib/missions/check-in-cta";
import {
  completedMilestoneKeys,
  milestonePlanFor,
  milestoneProgress,
  nextMilestoneStep,
} from "@/lib/missions/milestones";
import { challengeWindowOver, missionDay } from "@/lib/missions/progress";
import type { MemberMission } from "@/lib/missions/types";

export const CHALLENGE_COMPLETED = "Challenge completed";

export function homeChallengeCopy(mission: MemberMission) {
  const milestones = milestonePlanFor({ slug: mission.slug, name: mission.name });

  if (milestones) {
    const doneKeys = completedMilestoneKeys(mission.milestoneCompletions);
    const progress = milestoneProgress(milestones, doneKeys);
    const next = nextMilestoneStep(milestones, doneKeys);
    const done = progress.total > 0 && progress.done >= progress.total;

    return {
      done,
      milestones: true,
      line: done ? CHALLENGE_COMPLETED : `${progress.done} of ${progress.total} milestones`,
      action: next ? next.ctaLabel : "View milestones",
      percent: progress.percent,
    };
  }

  const done = mission.status === "completed" || challengeWindowOver(mission.startedAt, mission.durationDays);
  const day = missionDay(mission.startedAt, mission.durationDays);

  return {
    done,
    milestones: false,
    line: done ? CHALLENGE_COMPLETED : `Day ${day} of ${mission.durationDays}`,
    action: done ? CHALLENGE_COMPLETED : challengeCheckInCta({ slug: mission.slug, name: mission.name }).label,
    percent: done ? 100 : Math.round((day / Math.max(1, mission.durationDays)) * 100),
  };
}
