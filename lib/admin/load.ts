import "server-only";

import { missingPhase4Sql } from "@/lib/experiments/call";
import { createClient } from "@/lib/supabase/server";

export async function loadStaff(name: string, args: Record<string, unknown> = {}) {
  const { supabase } = await createClient();
  const { data, error } = await supabase.rpc(name, args);
  const body = (data ?? {}) as Record<string, unknown> & {
    ok?: boolean;
    code?: string;
    message?: string;
  };

  if (missingPhase4Sql(error)) {
    return { state: "sql" as const, data: body };
  }

  if (error || body.ok === false) {
    return {
      state: body.code === "forbidden" ? ("forbidden" as const) : ("error" as const),
      data: body,
    };
  }

  return { state: "ready" as const, data: body };
}
