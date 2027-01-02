/** A form that can be looked for, by what its name is written with. */
export interface Entry {
  at: number;
  letters: string;
}

const NOT_WRITTEN = /[^\p{L}\p{N}]/gu;

export const lettersOf = (name: string): string =>
  name.toLocaleUpperCase().replace(NOT_WRITTEN, "");

/** All that the names are written with, whatever the alphabet of the language. */
export const alphabetOf = (entries: readonly Entry[]): readonly string[] =>
  [...new Set(entries.flatMap(({ letters }) => [...letters]))].sort((a, b) => a.localeCompare(b));

/** Those with the query in their name, the ones that start with it first. */
export function hitsOf(entries: readonly Entry[], query: string): readonly number[] {
  if (query === "") return [];
  const found = entries.filter(({ letters }) => letters.includes(query));
  const starts = ({ letters }: Entry) => (letters.startsWith(query) ? 0 : 1);
  return found.sort((a, b) => starts(a) - starts(b)).map(({ at }) => at);
}

/** The letters that can come after the query and still find something. */
export function followersOf(entries: readonly Entry[], query: string): ReadonlySet<string> {
  // Each piece but the first comes right after a query; with none, every letter is a piece.
  const afterQuery = entries.flatMap(({ letters }) =>
    query === "" ? [...letters] : letters.split(query).slice(1),
  );
  return new Set(afterQuery.flatMap(([next]) => next ?? []));
}
