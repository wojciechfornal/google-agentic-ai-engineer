const NON_DECOMPOSING_LATIN_MAP: Readonly<Record<string, string>> = {
  'ł': 'l',
  'ø': 'o',
  'đ': 'd',
  'ß': 'ss',
  'æ': 'ae',
  'œ': 'oe',
};

/**
 * Converts a string into a lowercase, filename-safe slug using `'-'` as the separator.
 *
 * - Decomposes Unicode characters and strips combining diacritical marks
 * - Lowercases and transliterates common non-decomposing Latin characters (`ł`, `ø`, `đ`, `ß`, `æ`, `œ`)
 * - Removes straight and curly apostrophes so contractions/possessives stay intact
 * - Replaces runs of characters outside `[a-z0-9]` with `'-'` and trims edge hyphens
 * - Optionally truncates to `maxLength` without leaving a trailing hyphen
 */
export function slugify(input: string, maxLength?: number): string {
  const slug = input
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[łøđßæœ]/g, (char) => NON_DECOMPOSING_LATIN_MAP[char] ?? char)
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (maxLength === undefined) {
    return slug;
  }

  if (!Number.isFinite(maxLength) || maxLength <= 0) {
    return '';
  }

  return slug.slice(0, Math.floor(maxLength)).replace(/-+$/, '');
}
