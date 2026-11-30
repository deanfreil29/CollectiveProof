export const LOCAL_EVENTS_SQL = "cp-app/supabase/migrations/20261128180000_local_events.sql";

export const LOCAL_EVENTS_SQL_MESSAGE =
  "Local events need one more SQL file. Paste the whole file cp-app/supabase/migrations/20261128180000_local_events.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then refresh.";

export const eventTypes = ["run", "walking_group", "food_fair", "bp_screening", "other"] as const;
export const eventRecurrence = ["none", "weekly", "monthly"] as const;

export type EventType = (typeof eventTypes)[number];
export type EventRecurrence = (typeof eventRecurrence)[number];

export type LocalEvent = {
  id: string;
  name: string;
  startsAt: string;
  address: string | null;
  zip: string | null;
  description: string | null;
  eventType: EventType;
  missionId: string | null;
  missionName: string | null;
  missionSlug: string | null;
  conditions: string[];
  isFree: boolean;
  costCents: number | null;
  officialUrl: string | null;
  recurrence: EventRecurrence;
  status: "live" | "pending_review";
  distanceMiles: number | null;
  goingCount: number;
  myStatus: "going" | "went" | null;
  mine: boolean;
};

export type LocalBoard = {
  zip: string | null;
  placed: boolean;
  needsSql: boolean;
  events: LocalEvent[];
  upcomingCount: number;
};

export const EVENT_TYPE_LABEL: Record<EventType, string> = {
  run: "5K or run",
  walking_group: "Walking group",
  food_fair: "Food fair or market",
  bp_screening: "Blood pressure screening",
  other: "Other",
};

export function emptyLocalBoard(): LocalBoard {
  return { zip: null, placed: false, needsSql: false, events: [], upcomingCount: 0 };
}
