import { exportMemberData } from "@/lib/account/export";
import { jsonNoStore } from "@/lib/http/respond";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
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
  const username = typeof profile?.username === "string" ? profile.username : "member";
  const payload = await exportMemberData(username);
  const body = JSON.stringify(payload, null, 2);
  const stamp = new Date().toISOString().slice(0, 10);
  const response = new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="collective-proof-${username}-${stamp}.json"`,
      "Cache-Control": "private, no-store",
    },
  });

  for (const [key, value] of Object.entries(cacheHeaders)) {
    response.headers.set(key, value);
  }

  return response;
}
