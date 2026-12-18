import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth-shell";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { shareMeta } from "@/lib/seo";
import { missingPublicEnv } from "@/lib/supabase/env";

export const metadata: Metadata = shareMeta(
  "Choose a new password",
  "Choose a new password for your Collective Proof account.",
  { path: "/reset-password", robots: { index: false, follow: false } },
);

export default function ResetPasswordPage() {
  const missing = missingPublicEnv();

  return (
    <AuthShell
      title="Choose a new password"
      tagline="Lower your numbers, one challenge at a time."
      notice={
        missing.length > 0
          ? `Add ${missing.join(", ")} to cp-app/.env.local, then restart the app.`
          : undefined
      }
      trailing={
        <Link className="btn-secondary" href="/login">
          Log in
        </Link>
      }
    >
      <ResetPasswordForm configured={missing.length === 0} />
    </AuthShell>
  );
}
