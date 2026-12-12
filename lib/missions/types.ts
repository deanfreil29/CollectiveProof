import type { PlanAnswer } from "@/lib/missions/plan-prompts";

export type CatalogMission = {
  id: string;
  slug: string;
  name: string;
  type: string;
  category: string;
  rows: string[];
  target: string;
  days: number;
  difficulty: string | null;
  conditions: string[];
  copyApproved: boolean;
  withYou: number;
};

export type MemberMission = {
  id: string;
  missionId: string;
  slug: string;
  name: string;
  target: string;
  conditions: string[];
  durationDays: number;
  type: string;
  status: "active" | "completed" | "ended_early";
  startedAt: string;
  endedAt: string | null;
  share: boolean;
  resultTag: "clean" | "combo" | null;
  logDates: string[];
  skipDates: string[];
  checkInWeeks: number[];
  privatePlan: string | null;
  planAnswers: PlanAnswer[];
  /** Milestone key → ISO completed_at. Private to this enrollment. */
  milestoneCompletions: Record<string, string>;
  withYou: number;
  checkedInToday: number;
};

export type MissionReading = {
  metric: string;
  value: number | string;
  unit: string;
  measuredAt: string;
  enteredAt: string;
};

export type MissionDetail = {
  id: string;
  slug: string;
  name: string;
  type: string;
  category: string;
  target: string;
  days: number;
  difficulty: string | null;
  conditions: string[];
  copyApproved: boolean;
  steps: string[];
  doctorWarning: string | null;
  scienceGrade: string | null;
  scienceNote: string | null;
  cost: string | null;
  status: string | null;
  proposer: string | null;
  amount: string | null;
  ideaSource: string | null;
  memberCount: number;
  flaggedByMe: boolean;
  instructions: string | null;
};

export const SQL_FILE = "cp-app/supabase/migrations/20261124180000_phase2_missions.sql";

export const SHARED_READINGS_SQL_FILE =
  "cp-app/supabase/migrations/20261126050000_shared_readings.sql";

export const SHARED_READINGS_SQL_MESSAGE =
  "Sharing a number with a challenge needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261126050000_shared_readings.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then save this number again.";

export const SKIP_SQL_MESSAGE =
  "Skipping a day needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261203040000_challenge_day_skips.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try the skip again.";

export const PLAN_SQL_FILE = "cp-app/supabase/migrations/20261211210000_challenge_plan_answers.sql";

export const PLAN_SQL_MESSAGE =
  "Saving your plan needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261211210000_challenge_plan_answers.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const PRIVATE_PLAN_SQL_FILE = "cp-app/supabase/migrations/20261203173000_enrollment_private_plan.sql";

export const PRIVATE_PLAN_SQL_MESSAGE =
  "Saving a private plan needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261203173000_enrollment_private_plan.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then save again.";

export const MILESTONE_SQL_FILE = "cp-app/supabase/migrations/20261204010000_enrollment_milestones.sql";

export const MILESTONE_SQL_MESSAGE =
  "Saving a milestone needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261204010000_enrollment_milestones.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const MILESTONE_LOG_SQL_FILE = "cp-app/supabase/migrations/20261206203000_milestone_event_date.sql";

export const MILESTONE_LOG_SQL_MESSAGE =
  "Saving an event date or undoing a milestone needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261206203000_milestone_event_date.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const FINISH_RATING_SQL_FILE = "cp-app/supabase/migrations/20261212030000_finish_mission_side_effects.sql";

export const FINISH_RATING_SQL_MESSAGE =
  "Leaving or finishing a challenge needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261212030000_finish_mission_side_effects.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted. You should see a Results row that says finish_mission updated, then try again.";

export const UNMARK_SQL_FILE = "cp-app/supabase/migrations/20261204020000_unmark_done_and_propose_both.sql";

export const UNMARK_SQL_MESSAGE =
  "Unmarking a day needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261204020000_unmark_done_and_propose_both.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const MARK_PAST_DAY_SQL_FILE = "cp-app/supabase/migrations/20261208214000_mark_past_days.sql";

export const MARK_PAST_DAY_SQL_MESSAGE =
  "Marking an earlier day needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261208214000_mark_past_days.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const UNDO_SKIP_SQL_FILE = "cp-app/supabase/migrations/20261208223000_undo_skip.sql";

export const UNDO_SKIP_SQL_MESSAGE =
  "Undoing a skip needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261208223000_undo_skip.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const REPEAT_SQL_FILE = "cp-app/supabase/migrations/20261208235000_repeat_challenge.sql";

export const REPEAT_SQL_MESSAGE =
  "Starting a challenge again needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261208235000_repeat_challenge.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const SQL_MESSAGE =
  "The 10 challenges are still hidden on the testing project (id starts with mwxc and ends with kiyv). Paste the whole file cp-app/supabase/migrations/20261124180000_phase2_missions.sql into that project's SQL editor, click Run with nothing highlighted, then refresh.";

export function targetLabel(target: string) {
  const labels: Record<string, string> = {
    blood_pressure: "Blood pressure",
    ldl: "LDL",
    hdl: "HDL",
    apob: "ApoB",
    triglycerides: "Triglycerides",
    total_cholesterol: "Total cholesterol",
    weight: "Weight",
  };

  return labels[target] ?? "Other";
}
