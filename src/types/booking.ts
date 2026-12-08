import type { Timestamp } from 'firebase/firestore';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'rejected';

/** Document at `bookings/{bookingId}` (plan.md, section 5.1). */
export interface Booking {
  id: string;
  listingId: string;
  /** Snapshot. */
  listingTitle: string;
  /** Snapshot. */
  listingCity: string;
  /** Snapshot. */
  listingPhotoUrl: string;
  guestId: string;
  /** Snapshot. */
  guestName: string;
  /** Snapshot. */
  guestPhotoUrl: string | null;
  hostId: string;
  /** Snapshot. */
  hostName: string;
  /** YYYY-MM-DD */
  checkInDate: string;
  /** YYYY-MM-DD */
  checkOutDate: string;
  /** YYYY-MM-DD, last night of the range (the day before checkOutDate). */
  lastNightDate: string;
  /** 15:00 America/Lima of checkInDate. */
  checkInAt: Timestamp;
  /** 12:00 America/Lima of checkOutDate. */
  checkOutAt: Timestamp;
  adults: number;
  children: number;
  guestsCount: number;
  /** Integer PEN. */
  pricePerNight: number;
  /** 1 to 30. */
  nightsCount: number;
  subtotal: number;
  /** 10% of the subtotal, rounded to 2 decimals. */
  serviceFee: number;
  total: number;
  status: BookingStatus;
  /** Starts at false. */
  hasReview: boolean;
  createdAt: Timestamp;
  resolvedAt: Timestamp | null;
  cancelledAt: Timestamp | null;
}

export type OccupiedNightStatus = 'pending' | 'confirmed';

/** Document at `listings/{listingId}/nights/{date}`; the document ID is the date. */
export interface OccupiedNight {
  listingId: string;
  /** YYYY-MM-DD */
  date: string;
  bookingId: string;
  status: OccupiedNightStatus;
  /** 15:00 America/Lima of the arrival day of the linked booking. */
  checkInAt: Timestamp;
  createdAt: Timestamp;
}
