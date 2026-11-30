const SECRET =
  /eyJ[A-Za-z0-9_-]{8,}|sb_(secret|publishable)_|service_role|access_token|refresh_token|token_hash|code_verifier|apikey/i;

export function publicAuthMessage(message: string | undefined, fallback: string) {
  const text = (message ?? "").replace(/\s+/g, " ").trim();

  if (
    !text ||
    text.length > 280 ||
    SECRET.test(text) ||
    /https?:\/\/\S+/.test(text) ||
    text.includes("__TURBOPACK__") ||
    text.includes("node_modules")
  ) {
    return fallback;
  }

  return text;
}
