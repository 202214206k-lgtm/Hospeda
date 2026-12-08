/**
 * Formats an amount in Peruvian soles: "S/ 420", "S/ 20,000", "S/ 42.50".
 * Whole amounts have no decimals; others always show 2.
 */
export function formatPEN(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError('amount must be a finite number.');
  }
  const cents = Math.round((Math.abs(amount) + Number.EPSILON) * 100);
  const isWhole = cents % 100 === 0;
  const fixed = (cents / 100).toFixed(isWhole ? 0 : 2);
  const [integerPart = '0', decimalPart] = fixed.split('.');
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = amount < 0 && cents !== 0 ? '-' : '';
  const body = decimalPart === undefined ? grouped : `${grouped}.${decimalPart}`;
  return `${sign}S/ ${body}`;
}
