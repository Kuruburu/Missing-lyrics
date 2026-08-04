/**
 * Text matching for the pickers.
 *
 * Diacritic-insensitive on purpose: half the library is Polish and nobody
 * reaches for ż or ł while typing a search box, so "pokaz siebie" has to find
 * "Pokaż siebie".
 */

// NFD splits most accented letters into a base letter plus a combining mark,
// which the range below strips. Polish ł has no decomposition — it is its own
// letter, not l + a mark — so it is folded by hand.
const COMBINING_MARKS = /[\u0300-\u036f]/g;

/**
 * Folds text into the form everything is compared in: lower case, no
 * diacritics.
 *
 * This is also what gets stored in `Song.searchText` / `Bundle.searchText`, so
 * a row is searchable by exactly the string a query normalizes to. Change this
 * and the columns need rebuilding — see `pnpm db:backfill-search`.
 */
export function normalizeForSearch(value: string): string {
  return value.normalize("NFD").replace(COMBINING_MARKS, "").replace(/ł/g, "l").replace(/Ł/g, "L").toLowerCase();
}

/** Joins the fields a row is findable by into one normalized haystack. */
export function buildSearchText(...fields: (string | null | undefined)[]): string {
  return normalizeForSearch(fields.filter(Boolean).join(" "));
}

/**
 * The words a query is made of, normalized. Every one of them has to appear in
 * a row's searchText for it to match, so "mela pust" finds "Mela Pustelnik" and
 * word order does not matter. An empty query yields no words, i.e. matches
 * everything.
 */
export function queryWords(query: string): string[] {
  return normalizeForSearch(query).split(/\s+/).filter(Boolean);
}

/**
 * The in-memory equivalent of the database query in `searchLibrary` — same
 * rules, for filtering a list that is already loaded.
 */
export function matchesQuery(query: string, ...fields: (string | null | undefined)[]): boolean {
  const words = queryWords(query);
  if (words.length === 0) return true;

  const haystack = buildSearchText(...fields);
  return words.every((word) => haystack.includes(word));
}
