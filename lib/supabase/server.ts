import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { requirePublicEnv } from "@/lib/supabase/env";

export async function createClient() {
  const { url, anonKey } = requirePublicEnv();
  const cookieStore = await cookies();
  const cacheHeaders: Record<string, string> = {};

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet, headers) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
          Object.assign(cacheHeaders, headers);
        } catch {
          // Server Components cannot always write cookies.
          // proxy.ts refreshes the session on the next request.
        }
      },
    },
  });

  return { supabase, cacheHeaders };
}
