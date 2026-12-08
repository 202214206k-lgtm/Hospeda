import type { ListingCategory, SpaceType } from './listing';

/** Search and filter state (spec.md, section 7.3). All dates are YYYY-MM-DD. */
export interface SearchFilters {
  /** Free text; empty string means no destination filter. */
  destination: string;
  /** Both dates are set together or both are null. */
  checkInDate: string | null;
  checkOutDate: string | null;
  /** 1 to 16. */
  adults: number;
  /** 0 to 10. */
  children: number;
  category: ListingCategory | null;
  priceMin: number | null;
  priceMax: number | null;
  spaceTypes: SpaceType[];
  amenities: string[];
  instantBookingOnly: boolean;
}
