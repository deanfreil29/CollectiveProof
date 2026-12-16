import { jsonNoStore } from "@/lib/http/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const confirm = typeof record.confirm === "string" ? record.confirm.trim() : "";
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();
  const username = typeof profile?.username === "string" ? profile.username : "";

  if (!username || username !== confirm) {
    return jsonNoStore({ ok: false, message: "Type your username exactly to confirm." }, 400, cacheHeaders);
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.deleteUser(user.id);

    if (error) {
      return jsonNoStore({ ok: false, message: "The account could not be deleted. Try again." }, 500, cacheHeaders);
    }
  } catch {
    return jsonNoStore({ ok: false, message: "The account could not be deleted. Try again." }, 500, cacheHeaders);
  }

  await supabase.auth.signOut();
  return jsonNoStore({ ok: true }, 200, cacheHeaders);
}
