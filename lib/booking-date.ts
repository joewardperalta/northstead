export const BUSINESS_TIME_ZONE = "America/Toronto";

const YMD_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const HOLIDAY_BLACKOUT_START = "2026-12-23";
const HOLIDAY_BLACKOUT_END = "2027-01-05";

export function getBusinessDateYmd(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

export function addCalendarDays(ymd: string, days: number): string {
  const [year, month, day] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

export function getEarliestBookingDateYmd(now: Date = new Date()): string {
  return addCalendarDays(getBusinessDateYmd(now), 1);
}

export function isValidDateYmd(ymd: string): boolean {
  if (!YMD_PATTERN.test(ymd)) return false;

  const [year, month, day] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day
  );
}

export function isBookableDateYmd(
  ymd: string,
  now: Date = new Date()
): boolean {
  return (
    isValidDateYmd(ymd) &&
    ymd >= getEarliestBookingDateYmd(now) &&
    (ymd < HOLIDAY_BLACKOUT_START || ymd > HOLIDAY_BLACKOUT_END)
  );
}

export function localDateToYmd(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function ymdToLocalDate(ymd: string): Date {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(year, month - 1, day);
}
