const EARLIEST_BIRTH = Date.UTC(1900, 0, 1);

export function parseIsoDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

export function isAtLeast18(isoDate: string, today = new Date()): boolean {
  const birth = parseIsoDate(isoDate);

  if (!birth || birth.getTime() < EARLIEST_BIRTH) {
    return false;
  }

  const cutoff = new Date(
    Date.UTC(today.getUTCFullYear() - 18, today.getUTCMonth(), today.getUTCDate()),
  );

  return birth.getTime() <= cutoff.getTime();
}
