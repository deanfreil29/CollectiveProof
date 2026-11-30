type ImplicitGrant = { kind: "implicit"; accessToken: string; refreshToken: string };
type TokenHashGrant = { kind: "token_hash"; tokenHash: string };
type CodeGrant = { kind: "code"; code: string };
type LinkProblem = { kind: "problem"; message: string };

export type RecoveryHandoff = ImplicitGrant | TokenHashGrant | CodeGrant | LinkProblem;

let pending: RecoveryHandoff | null = null;

function readAndStrip(): RecoveryHandoff | null {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");
  const tokenHash = query.get("token_hash");
  const code = query.get("code");
  const error = query.get("error_description") || query.get("error_code") || query.get("error");

  let found: RecoveryHandoff | null = null;

  if (hash.get("type") === "recovery" && accessToken && refreshToken) {
    found = { kind: "implicit", accessToken, refreshToken };
  } else if (query.get("type") === "recovery" && tokenHash) {
    found = { kind: "token_hash", tokenHash };
  } else if (code) {
    found = { kind: "code", code };
  } else if (error) {
    found = { kind: "problem", message: error };
  }

  if (found) {
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }

  return found;
}

export function takeRecoveryHandoff(): RecoveryHandoff | null {
  if (typeof window === "undefined") {
    return null;
  }

  const fromUrl = readAndStrip();

  if (fromUrl) {
    pending = fromUrl;
    return fromUrl;
  }

  return pending;
}

export function clearRecoveryHandoff() {
  pending = null;
}
