import { describe, expect, it } from 'vitest';
import { formatPEN } from '../currency';
import {
  MAX_IMAGE_BYTES,
  isValidPhotoCount,
  validateImageFile,
} from '../imageValidation';
import { calculatePricing, roundTo2 } from '../pricing';
import { normalizeText, startsWithNormalized } from '../textNormalize';

describe('calculatePricing', () => {
  it('computes subtotal, 10% fee and total', () => {
    expect(calculatePricing(420, 3)).toEqual({
      subtotal: 1260,
      serviceFee: 126,
      total: 1386,
    });
  });

  it('keeps 2 decimals in the fee', () => {
    expect(calculatePricing(265, 1)).toEqual({
      subtotal: 265,
      serviceFee: 26.5,
      total: 291.5,
    });
    expect(calculatePricing(333, 1)).toEqual({
      subtotal: 333,
      serviceFee: 33.3,
      total: 366.3,
    });
  });

  it('accepts 1 and 30 nights', () => {
    expect(calculatePricing(20, 1).total).toBe(22);
    expect(calculatePricing(20000, 30)).toEqual({
      subtotal: 600000,
      serviceFee: 60000,
      total: 660000,
    });
  });

  it('rejects invalid prices and night counts', () => {
    expect(() => calculatePricing(0, 2)).toThrow(RangeError);
    expect(() => calculatePricing(99.5, 2)).toThrow(RangeError);
    expect(() => calculatePricing(100, 0)).toThrow(RangeError);
    expect(() => calculatePricing(100, 31)).toThrow(RangeError);
    expect(() => calculatePricing(100, 1.5)).toThrow(RangeError);
  });

  it('roundTo2 rounds half up', () => {
    expect(roundTo2(1.005)).toBe(1.01);
    expect(roundTo2(2.675)).toBe(2.68);
    expect(roundTo2(10)).toBe(10);
  });
});

describe('formatPEN', () => {
  it('shows whole amounts without decimals', () => {
    expect(formatPEN(420)).toBe('S/ 420');
    expect(formatPEN(0)).toBe('S/ 0');
  });

  it('groups thousands', () => {
    expect(formatPEN(20000)).toBe('S/ 20,000');
    expect(formatPEN(1234567)).toBe('S/ 1,234,567');
  });

  it('shows 2 decimals when needed', () => {
    expect(formatPEN(26.5)).toBe('S/ 26.50');
    expect(formatPEN(1386.3)).toBe('S/ 1,386.30');
  });

  it('handles negatives and rejects non-finite values', () => {
    expect(formatPEN(-5)).toBe('-S/ 5');
    expect(() => formatPEN(Number.NaN)).toThrow(RangeError);
  });
});

describe('normalizeText', () => {
  it('lowercases and removes accents', () => {
    expect(normalizeText('Cusco')).toBe('cusco');
    expect(normalizeText('Huánuco')).toBe('huanuco');
    expect(normalizeText('ÁNCASH')).toBe('ancash');
    expect(normalizeText('Piña')).toBe('pina');
  });

  it('trims and collapses spaces', () => {
    expect(normalizeText('  Valle   Sagrado ')).toBe('valle sagrado');
  });
});

describe('startsWithNormalized', () => {
  it('matches by prefix ignoring case and accents', () => {
    expect(startsWithNormalized('Cusco', 'cus')).toBe(true);
    expect(startsWithNormalized('Máncora', 'MAN')).toBe(true);
    expect(startsWithNormalized('Valle Sagrado', 'valle s')).toBe(true);
  });

  it('does not match inside the text', () => {
    expect(startsWithNormalized('Cusco', 'usc')).toBe(false);
    expect(startsWithNormalized('Lima', 'lime')).toBe(false);
  });
});

describe('validateImageFile', () => {
  it('accepts JPG, PNG and WEBP up to 5 MB', () => {
    expect(validateImageFile({ type: 'image/jpeg', size: 1000 })).toEqual({ valid: true });
    expect(validateImageFile({ type: 'image/png', size: 1000 })).toEqual({ valid: true });
    expect(validateImageFile({ type: 'image/webp', size: MAX_IMAGE_BYTES })).toEqual({ valid: true });
  });

  it('rejects files over 5 MB', () => {
    const result = validateImageFile({ type: 'image/jpeg', size: MAX_IMAGE_BYTES + 1 });
    expect(result).toMatchObject({ valid: false, reason: 'size' });
  });

  it('rejects other formats', () => {
    expect(validateImageFile({ type: 'image/gif', size: 1000 })).toMatchObject({
      valid: false,
      reason: 'type',
    });
    expect(validateImageFile({ type: 'application/pdf', size: 1000 })).toMatchObject({
      valid: false,
      reason: 'type',
    });
  });

  it('rejects empty files', () => {
    expect(validateImageFile({ type: 'image/png', size: 0 })).toMatchObject({
      valid: false,
      reason: 'empty',
    });
  });
});

describe('isValidPhotoCount', () => {
  it('requires between 3 and 10 photos', () => {
    expect(isValidPhotoCount(2)).toBe(false);
    expect(isValidPhotoCount(3)).toBe(true);
    expect(isValidPhotoCount(10)).toBe(true);
    expect(isValidPhotoCount(11)).toBe(false);
  });
});
