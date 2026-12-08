import type { Timestamp } from 'firebase/firestore';

export type SpaceType = 'house' | 'apartment' | 'room' | 'cabin';

export type ListingCategory = 'beach' | 'mountain' | 'city' | 'countryside';

export type BookingMode = 'instant' | 'manual';

export type ListingVisibility = 'active' | 'paused' | 'hidden';

/** Document at `listings/{listingId}` (plan.md, section 5.1). */
export interface Listing {
  id: string;
  hostId: string;
  /** Snapshot of the host name. */
  hostName: string;
  /** Snapshot of the host photo. */
  hostPhotoUrl: string | null;
  /** Snapshot managed by the admin. */
  hostVerified: boolean;
  /** Snapshot managed by the admin. */
  hostSuspended: boolean;
  title: string;
  description: string;
  spaceType: SpaceType;
  category: ListingCategory;
  city: string;
  /** Lowercase, no diacritics; used for prefix search. */
  cityNormalized: string;
  address: string;
  /** Integer 1-16. */
  capacity: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  /** Fixed list of English keys mapped to Spanish labels in the UI. */
  amenities: string[];
  /** 3 to 10 Storage URLs, in display order. */
  photos: string[];
  /** Integer PEN, 20-20000. */
  pricePerNight: number;
  bookingMode: BookingMode;
  visibility: ListingVisibility;
  /** Starts at 0. The average is computed on the client as ratingSum / reviewCount. */
  ratingSum: number;
  /** Starts at 0. */
  reviewCount: number;
  /** Starts at null. Lets the rules validate the review transaction. */
  lastReviewId: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
