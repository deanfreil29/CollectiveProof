import Link from "next/link";

import type { DashboardSeason } from "@/lib/seasons/rules";

export function SeasonHome({
  joined,
  joinHref,
  joinLabel,
  showJoin,
  failed,
}: {
  joined: DashboardSeason[];
  joinHref: string;
  joinLabel: string;
  showJoin: boolean;
  failed: boolean;
}) {
  return (
    <section className="season-home" aria-label="Seasons">
      <div className="season-home-top">
        <p className="home-kicker">Seasons</p>
        <Link className="standing-link" href="/seasons">
          Seasons tab
          <svg className="link-arrow" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
      {failed ? <p>Seasons could not be loaded. Refresh and try again.</p> : null}
      {joined.map((season) => (
        <Link key={season.id} className="season-home-entry" href={season.href}>
          <strong>{season.flair}</strong>
          <span>{season.detail}</span>
        </Link>
      ))}
      {!failed && joined.length === 0 ? (
        <p className="season-home-empty">
          You are not enrolled in a season.{" "}
          <Link href={joinHref}>
            Join the {joinLabel} Season now
            <svg className="link-arrow" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </p>
      ) : null}
      {!failed && showJoin && joined.length > 0 ? (
        <Link className="season-home-link" href={joinHref}>
          <strong>Join another season</strong>
          <span aria-hidden="true">›</span>
        </Link>
      ) : null}
    </section>
  );
}
