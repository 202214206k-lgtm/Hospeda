import { TZDate } from '@date-fns/tz';
import { addMonths, format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import type { Timestamp } from 'firebase/firestore';
import type { BookingStatus } from '../types/booking';

/** Official time zone of the product (project-rules.md). Lima is UTC-5 all year. */
export const LIMA_TIME_ZONE = 'America/Lima';

export const CHECK_IN_HOUR = 15;
export const CHECK_OUT_HOUR = 12;
export const MIN_NIGHTS = 1;
export const MAX_NIGHTS = 30;
export const MAX_ADVANCE_MONTHS = 12;
export const CANCELLATION_WINDOW_HOURS = 48;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const YMD_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Booking status shown to the user: the persisted ones plus the derived "expired". */
export type BookingDisplayStatus = BookingStatus | 'expired';

interface YmdParts {
  year: number;
  month: number;
  day: number;
}

function parseYMD(value: string): YmdParts {
  const match = YMD_PATTERN.exec(value);
  if (!match) {
    throw new RangeError(`Invalid date "${value}". Expected YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError(`Invalid calendar date "${value}".`);
  }
  return { year, month, day };
}

function utcDayNumber(value: string): number {
  const { year, month, day } = parseYMD(value);
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

function atLimaHour(dateYYYYMMDD: string, hour: number): Date {
  const { year, month, day } = parseYMD(dateYYYYMMDD);
  const lima = new TZDate(year, month - 1, day, hour, 0, 0, 0, LIMA_TIME_ZONE);
  return new Date(lima.getTime());
}

/** Current moment as seen in Lima. `now` is injectable for tests. */
export function getNowLima(now: Date = new Date()): TZDate {
  return new TZDate(now.getTime(), LIMA_TIME_ZONE);
}

/** Today's date in Lima as YYYY-MM-DD. */
export function getTodayLimaYYYYMMDD(now: Date = new Date()): string {
  return format(getNowLima(now), 'yyyy-MM-dd');
}

/** Latest allowed arrival date: today (Lima) plus 12 months. */
export function getMaxCheckInYYYYMMDD(now: Date = new Date()): string {
  return format(addMonths(getNowLima(now), MAX_ADVANCE_MONTHS), 'yyyy-MM-dd');
}

/** Check-in instant: 15:00 Lima of the given arrival date. */
export function getCheckInDate(checkInDateYYYYMMDD: string): Date {
  return atLimaHour(checkInDateYYYYMMDD, CHECK_IN_HOUR);
}

/** Check-out instant: 12:00 Lima of the given departure date. */
export function getCheckOutDate(checkOutDateYYYYMMDD: string): Date {
  return atLimaHour(checkOutDateYYYYMMDD, CHECK_OUT_HOUR);
}

/**
 * Nights occupied by a stay: from check-in (inclusive) to the day before
 * check-out. Throws a RangeError if the stay is not between 1 and 30 nights.
 */
export function enumerateNights(
  checkInDateYYYYMMDD: string,
  checkOutDateYYYYMMDD: string,
): string[] {
  const first = utcDayNumber(checkInDateYYYYMMDD);
  const nights = utcDayNumber(checkOutDateYYYYMMDD) - first;
  if (nights < MIN_NIGHTS || nights > MAX_NIGHTS) {
    throw new RangeError(
      `A stay must have between ${MIN_NIGHTS} and ${MAX_NIGHTS} nights (got ${nights}).`,
    );
  }
  const result: string[] = [];
  for (let i = 0; i < nights; i += 1) {
    const iso = new Date((first + i) * DAY_MS).toISOString();
    result.push(iso.slice(0, 10));
  }
  return result;
}

/** A booking can be cancelled only up to 48 h before check-in (inclusive). */
export function canCancelBooking(
  checkInAt: Date,
  now: Date = new Date(),
): boolean {
  return (
    checkInAt.getTime() - now.getTime() >= CANCELLATION_WINDOW_HOURS * HOUR_MS
  );
}

/**
 * Status to show in the UI. A pending booking whose check-in already passed
 * is "expired" (derived, never stored).
 */
export function deriveBookingDisplayStatus(
  booking: { status: BookingStatus; checkInAt: Timestamp },
  now: Date = new Date(),
): BookingDisplayStatus {
  if (
    booking.status === 'pending' &&
    now.getTime() >= booking.checkInAt.toDate().getTime()
  ) {
    return 'expired';
  }
  return booking.status;
}

/** Current month in Lima as YYYY-MM (used to filter "Ingresos del mes"). */
export function getCurrentMonthPrefixLima(now: Date = new Date()): string {
  return format(getNowLima(now), 'yyyy-MM');
}

function toLocalDate(value: string): Date {
  const { year, month, day } = parseYMD(value);
  return new Date(year, month - 1, day);
}

/** Spanish date range, e.g. "12 – 15 dic 2026" or "28 nov – 2 dic 2026". */
export function formatDateRangeEs(
  checkInDateYYYYMMDD: string,
  checkOutDateYYYYMMDD: string,
): string {
  const start = toLocalDate(checkInDateYYYYMMDD);
  const end = toLocalDate(checkOutDateYYYYMMDD);
  const options = { locale: es };

  if (start.getFullYear() !== end.getFullYear()) {
    return `${format(start, 'd MMM yyyy', options)} – ${format(end, 'd MMM yyyy', options)}`;
  }
  if (start.getMonth() !== end.getMonth()) {
    return `${format(start, 'd MMM', options)} – ${format(end, 'd MMM yyyy', options)}`;
  }
  return `${format(start, 'd', options)} – ${format(end, 'd MMM yyyy', options)}`;
}
