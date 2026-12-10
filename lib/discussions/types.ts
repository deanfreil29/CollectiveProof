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
