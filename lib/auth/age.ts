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

function monthLength(month: string) {
  const value = Number(month);

  if (value === 2) {
    return 29;
  }

  if (value === 4 || value === 6 || value === 9 || value === 11) {
    return 30;
  }

  return 31;
}

function takeMonth(digits: string) {
  const first = digits[0] ?? "";

  if (!first) {
    return { month: "", rest: "" };
  }

  if (first >= "2" && first <= "9") {
    return { month: `0${first}`, rest: digits.slice(digits.length === 1 ? 1 : 2) };
  }

  if (digits.length === 1) {
    return { month: first, rest: "" };
  }

  const second = digits[1] ?? "";

  if (first === "0") {
    if (second === "0") {
      return { month: "0", rest: digits.slice(2) };
    }

    return { month: `0${second}`, rest: digits.slice(2) };
  }

  if (second <= "2") {
    return { month: `1${second}`, rest: digits.slice(2) };
  }

  return { month: "12", rest: digits.slice(2) };
}

function takeDay(digits: string, maxDay: number) {
  const first = digits[0] ?? "";

  if (!first) {
    return { day: "", rest: "" };
  }

  if (first >= "4" && first <= "9") {
    const padded = `0${first}`;
    return Number(padded) > maxDay
      ? { day: String(maxDay).padStart(2, "0"), rest: digits.slice(1) }
      : { day: padded, rest: digits.slice(1) };
  }

  if (digits.length === 1) {
    return { day: first, rest: "" };
  }

  const day = digits.slice(0, 2);
  const rest = digits.slice(2);
  const value = Number(day);

  if (value === 0) {
    return { day: "0", rest };
  }

  if (value > maxDay) {
    return { day: String(maxDay).padStart(2, "0"), rest };
  }

  return { day, rest };
}

export function formatDobTyping(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  const { month, rest: afterMonth } = takeMonth(digits);
  const { day, rest: yearDigits } = takeDay(afterMonth, monthLength(month));
  const year = yearDigits.slice(0, 4);

  if (!month) {
    return "";
  }

  if (!day && !year) {
    return month;
  }

  if (!year) {
    return `${month}/${day}`;
  }

  return `${month}/${day}/${year}`;
}

export function parseDobInput(value: string): string | null {
  const trimmed = value.trim();

  if (parseIsoDate(trimmed)) {
    return trimmed;
  }

  const digits = trimmed.replace(/\D/g, "");

  if (digits.length !== 8) {
    return null;
  }

  const iso = `${digits.slice(4, 8)}-${digits.slice(0, 2)}-${digits.slice(2, 4)}`;
  return parseIsoDate(iso) ? iso : null;
}

export function typedDateValue(value: string) {
  const iso = parseIsoDate(value.trim());

  if (iso) {
    const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim()) ?? [];
    return year && month && day ? `${month}/${day}/${year}` : "";
  }

  return formatDobTyping(value);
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
