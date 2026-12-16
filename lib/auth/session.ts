import "server-only";

import { redirect } from "next/navigation";

import { missingPublicEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const PROFILE_CORE =
  "id, username, focus, unit_preference, onboarding_completed_at, suspended_at, role";

export type Profile = {
  id: string;
  username: string;
  focus: "blood_pressure" | "cholesterol" | "both" | null;
  unit_preference: "mg_dl" | "mmol_l";
  onboarding_completed_at: string | null;
  suspended_at: string | null;
  role: "member" | "moderator" | "admin";
  share_community_readings: boolean;
};

export type SessionState =
  | { status: "unconfigured"; missing: string[] }
  | { status: "unavailable"; message: string }
  | { status: "anonymous" }
  | { status: "missing-profile" }
  | { status: "ready"; profile: Profile };

export async function getSessionState(): Promise<SessionState> {
  const missing = missingPublicEnv();

  if (missing.length > 0) {
    return { status: "unconfigured", missing };
  }

  const { supabase } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "anonymous" };
  }

  const withShare = await supabase
    .from("profiles")
    .select(`${PROFILE_CORE}, share_community_readings`)
    .eq("id", user.id)
    .maybeSingle();
  const result = withShare.error
    ? await supabase.from("profiles").select(PROFILE_CORE).eq("id", user.id).maybeSingle()
    : withShare;

  if (result.error) {
    return {
      status: "unavailable",
      message: "Run the Phase 1 SQL migration in your Supabase SQL editor, then refresh this page.",
    };
  }

  if (!result.data) {
    return { status: "missing-profile" };
  }

  const data = result.data as Profile & { share_community_readings?: boolean | null };
  const role = data.role === "admin" || data.role === "moderator" ? data.role : "member";

  return {
    status: "ready",
    profile: {
      ...data,
      role,
      share_community_readings: data.share_community_readings !== false,
    },
  };
}

export function redirectTarget(
  session: SessionState,
  area: "public" | "onboarding" | "app",
): string | null {
  if (
    session.status === "unconfigured" ||
    session.status === "unavailable" ||
    session.status === "missing-profile"
  ) {
    return null;
  }

  if (session.status === "anonymous") {
    return area === "public" ? null : "/login";
  }

  if (session.profile.suspended_at) {
    return area === "app" ? null : "/missions";
  }

  if (!session.profile.onboarding_completed_at) {
    return area === "onboarding" ? null : "/start";
  }

  return area === "app" ? null : "/missions";
}

export function redirectFor(session: SessionState, area: "public" | "onboarding" | "app") {
  const target = redirectTarget(session, area);

  if (target) {
    redirect(target);
  }
}
