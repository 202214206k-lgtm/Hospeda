import { MAX_NIGHTS, MIN_NIGHTS } from './limaDate';

/** Service fee: 10% of the subtotal (spec.md, RN-03). */
export const SERVICE_FEE_RATE = 0.1;

export interface PriceBreakdown {
  /** pricePerNight x nightsCount. */
  subtotal: number;
  /** 10% of the subtotal, rounded to 2 decimals. */
  serviceFee: number;
  /** subtotal + serviceFee. */
  total: number;
}

/** Standard rounding to 2 decimals (half away from zero for positive values). */
export function roundTo2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Price of a stay in PEN. `pricePerNight` must be an integer and
 * `nightsCount` an integer between 1 and 30; otherwise a RangeError is thrown.
 */
export function calculatePricing(
  pricePerNight: number,
  nightsCount: number,
): PriceBreakdown {
  if (!Number.isInteger(pricePerNight) || pricePerNight <= 0) {
    throw new RangeError('pricePerNight must be a positive integer (PEN).');
  }
  if (
    !Number.isInteger(nightsCount) ||
    nightsCount < MIN_NIGHTS ||
    nightsCount > MAX_NIGHTS
  ) {
    throw new RangeError(
      `nightsCount must be an integer between ${MIN_NIGHTS} and ${MAX_NIGHTS}.`,
    );
  }
  const subtotal = pricePerNight * nightsCount;
  const serviceFee = roundTo2(subtotal * SERVICE_FEE_RATE);
  const total = roundTo2(subtotal + serviceFee);
  return { subtotal, serviceFee, total };
}
