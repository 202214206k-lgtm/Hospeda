/**
 * Lowercase, no diacritics, trimmed and with single spaces. Used for
 * `cityNormalized` and for prefix search (plan.md, section 6.a).
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** True if `value` starts with `query`, ignoring case, accents and extra spaces. */
export function startsWithNormalized(value: string, query: string): boolean {
  return normalizeText(value).startsWith(normalizeText(query));
}
