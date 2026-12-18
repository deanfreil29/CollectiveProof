import Link from "next/link";
import type { ReactNode } from "react";

import { LEGAL_EFFECTIVE, LEGAL_EMAIL, LEGAL_ENTITY, PRODUCT_NAME } from "@/lib/legal";

export function LegalPage({
  title,
  children,
  effective = LEGAL_EFFECTIVE,
}: {
  title: string;
  children: ReactNode;
  effective?: string;
}) {
  return (
    <article className="legal-page">
      <h1>{title}</h1>
      <p className="legal-meta">
        Effective {effective}. {PRODUCT_NAME} is operated by {LEGAL_ENTITY}.
      </p>
      <div className="legal-body">{children}</div>
      <p className="legal-meta">
        {LEGAL_ENTITY}
        <br />
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>
      </p>
      <nav className="legal-links" aria-label="Policies">
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Medical Disclaimer</Link>
      </nav>
    </article>
  );
}
