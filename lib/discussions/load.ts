import "server-only";

import type { ChallengePost } from "@/lib/discussions/types";
import { createClient } from "@/lib/supabase/server";

type RpcError = { code?: string; message?: string };

export function missingDiscussionSql(error: RpcError | null) {
  if (!error) {
    return false;
  }

  return (
    error.code === "PGRST202" ||
    /list_challenge_posts|list_public_challenge_posts|save_challenge_post|toggle_challenge_post_helpful|set_challenge_post_vote|update_challenge_post|delete_challenge_post|report_challenge_post|Could not find the function/i.test(
      error.message ?? "",
    )
  );
}

export async function loadChallengePosts(missionId: string) {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("list_challenge_posts", { p_mission_id: missionId });

  if (missingDiscussionSql(error)) {
    return { needsSql: true, failed: false, posts: [] as ChallengePost[] };
  }

  if (error) {
    return { needsSql: false, failed: true, posts: [] as ChallengePost[] };
  }

  return { needsSql: false, failed: false, posts: asPosts(data) };
}

export async function loadPublicChallengePosts(missionId: string) {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc("list_public_challenge_posts", { p_mission_id: missionId });

  if (missingDiscussionSql(error) || permissionDenied(error)) {
    return { needsSql: true, failed: false, posts: [] as ChallengePost[] };
  }

  if (error) {
    return { needsSql: false, failed: true, posts: [] as ChallengePost[] };
  }

  return { needsSql: false, failed: false, posts: asPosts(data) };
}

function permissionDenied(error: RpcError | null) {
  if (!error) {
    return false;
  }

  return error.code === "42501" || /permission denied|not find the function/i.test(error.message ?? "");
}

function asPosts(value: unknown): ChallengePost[] {
  const parsed = typeof value === "string" ? safeJson(value) : value;

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }

    const row = item as Record<string, unknown>;

    if (typeof row.id !== "string" || typeof row.body !== "string" || typeof row.username !== "string") {
      return [];
    }

    return [
      {
        id: row.id,
        parentId: typeof row.parentId === "string" ? row.parentId : null,
        kind: row.kind === "question" ? "question" : "discussion",
        body: row.body,
        createdAt: typeof row.createdAt === "string" ? row.createdAt : new Date().toISOString(),
        username: row.username,
        helpful: Number(row.helpful) || 0,
        voted: row.voted === true,
        up: Number(row.up ?? row.helpful) || 0,
        down: Number(row.down) || 0,
        vote: row.vote === 1 ? 1 : row.vote === -1 ? -1 : row.voted === true ? 1 : 0,
        mine: row.mine === true,
        reported: row.reported === true,
      },
    ];
  });
}

function safeJson(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return [];
  }
}
