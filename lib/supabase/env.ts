const publicNames = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"] as const;

export function missingPublicEnv(): string[] {
  return publicNames.filter((name) => !process.env[name]?.trim());
}

export function readPublicEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function requirePublicEnv() {
  const env = readPublicEnv();

  if (!env) {
    throw new Error("Supabase is not configured");
  }

  return env;
}
