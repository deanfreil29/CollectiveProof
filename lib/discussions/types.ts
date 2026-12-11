export type ChallengePost = {
  id: string;
  parentId: string | null;
  kind: "discussion" | "question";
  body: string;
  createdAt: string;
  username: string;
  helpful: number;
  voted: boolean;
  up: number;
  down: number;
  vote: -1 | 0 | 1;
  mine: boolean;
  reported: boolean;
};

export const DISCUSSION_SQL_FILE = "cp-app/supabase/migrations/20261126230000_challenge_discussions.sql";

export const DISCUSSION_SQL_MESSAGE =
  "Challenge notes need one SQL file. Paste the whole file cp-app/supabase/migrations/20261126230000_challenge_discussions.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens. Then click Run with nothing highlighted, and refresh.";

export const DISCUSSION_ACTIONS_SQL_FILE = "cp-app/supabase/migrations/20261208230000_challenge_note_actions.sql";

export const DISCUSSION_ACTIONS_SQL_MESSAGE =
  "Editing, deleting, voting, or reporting a note needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261208230000_challenge_note_actions.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.";

export const GUEST_NOTES_SQL_FILE = "cp-app/supabase/migrations/20261210220000_guest_challenge_notes.sql";

export const GUEST_NOTES_SQL_MESSAGE =
  "Guest challenge notes need one SQL file. Paste the whole file cp-app/supabase/migrations/20261210220000_guest_challenge_notes.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then refresh. Safe to re-run. Guests can then read community notes. They still cannot post, reply, vote, or report.";
