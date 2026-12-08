import type { Timestamp } from 'firebase/firestore';

export type ReviewRating = 1 | 2 | 3 | 4 | 5;

/** Document at `listings/{listingId}/reviews/{reviewId}`; reviewId equals bookingId. */
export interface Review {
  /** Equals bookingId. */
  id: string;
  listingId: string;
  bookingId: string;
  guestId: string;
  /** Snapshot. */
  guestName: string;
  /** Snapshot. */
  guestPhotoUrl: string | null;
  rating: ReviewRating;
  comment: string;
  createdAt: Timestamp;
}
