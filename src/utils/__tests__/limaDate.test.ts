import { Timestamp } from 'firebase/firestore';
import { describe, expect, it } from 'vitest';
import {
  canCancelBooking,
  deriveBookingDisplayStatus,
  enumerateNights,
  formatDateRangeEs,
  getCheckInDate,
  getCheckOutDate,
  getCurrentMonthPrefixLima,
  getMaxCheckInYYYYMMDD,
  getNowLima,
  getTodayLimaYYYYMMDD,
} from '../limaDate';

describe('getNowLima / getTodayLimaYYYYMMDD', () => {
  it('uses the Lima day when UTC is already the next day', () => {
    // 03:41 UTC on Dec 8 is 22:41 on Dec 7 in Lima (UTC-5).
    const now = new Date('2026-12-08T03:41:00Z');
    expect(getTodayLimaYYYYMMDD(now)).toBe('2026-12-07');
    expect(getNowLima(now).getHours()).toBe(22);
  });

  it('switches day exactly at 05:00 UTC', () => {
    expect(getTodayLimaYYYYMMDD(new Date('2026-12-08T04:59:59Z'))).toBe('2026-12-07');
    expect(getTodayLimaYYYYMMDD(new Date('2026-12-08T05:00:00Z'))).toBe('2026-12-08');
  });
});

describe('getMaxCheckInYYYYMMDD', () => {
  it('is today plus 12 months in Lima', () => {
    expect(getMaxCheckInYYYYMMDD(new Date('2026-12-08T03:41:00Z'))).toBe('2027-12-07');
  });

  it('clamps Feb 29 to Feb 28 of the next year', () => {
    expect(getMaxCheckInYYYYMMDD(new Date('2028-02-29T17:00:00Z'))).toBe('2029-02-28');
  });
});

describe('getCheckInDate / getCheckOutDate', () => {
  it('check-in is 15:00 Lima (20:00 UTC)', () => {
    expect(getCheckInDate('2026-12-10').toISOString()).toBe('2026-12-10T20:00:00.000Z');
  });

  it('check-out is 12:00 Lima (17:00 UTC)', () => {
    expect(getCheckOutDate('2026-12-12').toISOString()).toBe('2026-12-12T17:00:00.000Z');
  });

  it('rejects malformed or impossible dates', () => {
    expect(() => getCheckInDate('10-12-2026')).toThrow(RangeError);
    expect(() => getCheckInDate('2026-02-30')).toThrow(RangeError);
  });
});

describe('enumerateNights', () => {
  it('lists nights from check-in up to the day before check-out', () => {
    expect(enumerateNights('2026-12-10', '2026-12-13')).toEqual([
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
    ]);
  });

  it('crosses month and year boundaries', () => {
    expect(enumerateNights('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
    ]);
  });

  it('accepts 1 and 30 nights', () => {
    expect(enumerateNights('2026-12-10', '2026-12-11')).toHaveLength(1);
    expect(enumerateNights('2026-12-01', '2026-12-31')).toHaveLength(30);
  });

  it('rejects 0, negative and more than 30 nights', () => {
    expect(() => enumerateNights('2026-12-10', '2026-12-10')).toThrow(RangeError);
    expect(() => enumerateNights('2026-12-10', '2026-12-09')).toThrow(RangeError);
    expect(() => enumerateNights('2026-12-01', '2027-01-01')).toThrow(RangeError);
  });
});

describe('canCancelBooking', () => {
  const checkInAt = new Date('2026-12-10T20:00:00Z');

  it('allows cancelling exactly 48 h before check-in', () => {
    expect(canCancelBooking(checkInAt, new Date('2026-12-08T20:00:00Z'))).toBe(true);
  });

  it('blocks cancelling one millisecond later', () => {
    expect(canCancelBooking(checkInAt, new Date('2026-12-08T20:00:00.001Z'))).toBe(false);
  });

  it('blocks cancelling after check-in', () => {
    expect(canCancelBooking(checkInAt, new Date('2026-12-11T00:00:00Z'))).toBe(false);
  });
});

describe('deriveBookingDisplayStatus', () => {
  const checkInAt = Timestamp.fromDate(new Date('2026-12-10T20:00:00Z'));

  it('keeps a pending booking pending before check-in', () => {
    const now = new Date('2026-12-10T19:59:59Z');
    expect(deriveBookingDisplayStatus({ status: 'pending', checkInAt }, now)).toBe('pending');
  });

  it('turns a pending booking into expired from check-in on', () => {
    const now = new Date('2026-12-10T20:00:00Z');
    expect(deriveBookingDisplayStatus({ status: 'pending', checkInAt }, now)).toBe('expired');
  });

  it('never expires confirmed, cancelled or rejected bookings', () => {
    const now = new Date('2027-01-01T00:00:00Z');
    expect(deriveBookingDisplayStatus({ status: 'confirmed', checkInAt }, now)).toBe('confirmed');
    expect(deriveBookingDisplayStatus({ status: 'cancelled', checkInAt }, now)).toBe('cancelled');
    expect(deriveBookingDisplayStatus({ status: 'rejected', checkInAt }, now)).toBe('rejected');
  });
});

describe('getCurrentMonthPrefixLima', () => {
  it('uses the Lima month at the UTC month boundary', () => {
    expect(getCurrentMonthPrefixLima(new Date('2026-12-01T04:59:00Z'))).toBe('2026-11');
    expect(getCurrentMonthPrefixLima(new Date('2026-12-01T05:00:00Z'))).toBe('2026-12');
  });
});

describe('formatDateRangeEs', () => {
  it('formats a range within one month', () => {
    expect(formatDateRangeEs('2026-12-12', '2026-12-15')).toBe('12 – 15 dic 2026');
  });

  it('formats a range across months', () => {
    expect(formatDateRangeEs('2026-11-28', '2026-12-02')).toBe('28 nov – 2 dic 2026');
  });

  it('formats a range across years', () => {
    expect(formatDateRangeEs('2026-12-28', '2027-01-02')).toBe('28 dic 2026 – 2 ene 2027');
  });
});
