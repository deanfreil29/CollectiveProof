import type { ReactNode } from "react";
import Link from "next/link";

export function SiteBar({
  href = "/",
  nav,
  trailing,
}: {
  href?: string;
  nav?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <header className="site-bar">
      <div className="site site-bar-inner">
        <Link className="brand" href={href}>
          <span className="brand-mark" aria-hidden="true">
            <svg width="40" height="24" viewBox="0 0 42 24">
              <ellipse
                cx="15"
                cy="12"
                rx="9"
                ry="8.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <ellipse
                cx="27"
                cy="12"
                rx="9"
                ry="8.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              />
            </svg>
          </span>
          <span className="brand-name">Collective Proof</span>
        </Link>
        <div className="site-nav">{nav}</div>
        <div className="site-end">{trailing}</div>
      </div>
    </header>
  );
}
