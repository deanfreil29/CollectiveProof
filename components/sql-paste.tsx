import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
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
