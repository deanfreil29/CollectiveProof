import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import {
  GUEST_PAGES_SQL_FILE,
  GUEST_PAGES_SQL_MESSAGE,
  LEADERBOARD_PRIVACY_SQL_FILE,
  LEADERBOARD_PRIVACY_SQL_MESSAGE,
  PUBLIC_BROWSE_SQL_FILE,
  PUBLIC_BROWSE_SQL_MESSAGE,
} from "@/lib/reviews/types";
import {
  CALENDAR_SEASONS_SQL_FILE,
  CALENDAR_SEASONS_SQL_MESSAGE,
  SEASONS_SQL_FILE,
  SEASONS_SQL_MESSAGE,
} from "@/lib/seasons/types";

export function DraftNote({ label }: { label: string }) {
  if (/draft, needs review/i.test(label)) {
    return null;
  }

  return (
    <p className="draft-note">
      <strong>{label}</strong>
      <span> This wording is not final.</span>
    </p>
  );
}

export function SqlPaste({ setup = false }: { setup?: boolean }) {
  if (!setup) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  return (
    <section className="card stack" aria-labelledby="seasons-sql-title">
      <h2 id="seasons-sql-title">Paste the seasons SQL</h2>
      <p>{SEASONS_SQL_MESSAGE}</p>
      <p>
        <code>{SEASONS_SQL_FILE}</code>
      </p>
      <p>{CALENDAR_SEASONS_SQL_MESSAGE}</p>
      <p>
        <code>{CALENDAR_SEASONS_SQL_FILE}</code>
      </p>
    </section>
  );
}

export function PublicBrowseSqlPaste({ setup = false }: { setup?: boolean }) {
  if (!setup) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  return (
    <section className="card stack" aria-labelledby="public-browse-sql-title">
      <h2 id="public-browse-sql-title">Paste the public browse SQL</h2>
      <p>{PUBLIC_BROWSE_SQL_MESSAGE}</p>
      <p>
        <code>{PUBLIC_BROWSE_SQL_FILE}</code>
      </p>
    </section>
  );
}

export function LeaderboardPrivacySqlPaste({ setup = false }: { setup?: boolean }) {
  if (!setup) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  return (
    <section className="card stack" aria-labelledby="leaderboard-privacy-sql-title">
      <h2 id="leaderboard-privacy-sql-title">Paste the leaderboard privacy SQL</h2>
      <p>{LEADERBOARD_PRIVACY_SQL_MESSAGE}</p>
      <p>
        <code>{LEADERBOARD_PRIVACY_SQL_FILE}</code>
      </p>
    </section>
  );
}

export function GuestPagesSqlPaste({ setup = false }: { setup?: boolean }) {
  if (!setup) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  return (
    <section className="card stack" aria-labelledby="guest-pages-sql-title">
      <h2 id="guest-pages-sql-title">Paste the guest pages SQL</h2>
      <p>{GUEST_PAGES_SQL_MESSAGE}</p>
      <p>
        <code>{GUEST_PAGES_SQL_FILE}</code>
      </p>
    </section>
  );
}

export function CalendarSqlPaste({ setup = false }: { setup?: boolean }) {
  if (!setup) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  return (
    <section className="card stack" aria-labelledby="calendar-seasons-sql-title">
      <h2 id="calendar-seasons-sql-title">Paste the calendar seasons SQL</h2>
      <p>{CALENDAR_SEASONS_SQL_MESSAGE}</p>
      <p>
        <code>{CALENDAR_SEASONS_SQL_FILE}</code>
      </p>
    </section>
  );
}
