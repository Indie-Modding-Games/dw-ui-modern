import type { Kin } from "./use-kin";

/**
 * A form can come from several, which makes a web and not a tree. Here each one hangs from a single
 * parent, so that it belongs to one family and there is one way to it.
 */
export interface Families {
  /** The first of its family, which is itself for a form that comes from none. */
  founder: (at: number) => number;
  /** The way from the founder to a form, both with it. */
  line: (at: number) => readonly number[];
  /** All the forms, family after family, so that those of one stand together. */
  order: readonly number[];
}

/** What the families need to know of a form. */
export interface Member {
  /** How far it is along its evolution: a parent comes before. */
  order: number;
  /** Whether the player has had it. */
  raised: boolean;
}

export function familiesOf(members: readonly Member[], { parents }: Kin): Families {
  const levels = members.map(({ order }) => order);
  const hung = members.map((): number[] => []);
  const parentOf = new Map<number, number>();
  const byLevel = levels.map((_, at) => at).sort((a, b) => levels[a]! - levels[b]! || a - b);

  for (const at of byLevel) {
    const before = parents[at]!.filter((parent) => levels[parent]! < levels[at]!);
    if (before.length === 0) continue;
    // A known one tells the player more. Then the one with the fewest, so that no branch takes them all.
    const known = before.filter((parent) => members[parent]!.raised);
    const parent = (known.length > 0 ? known : before).reduce((best, other) =>
      hung[other]!.length < hung[best]!.length ? other : best,
    );
    parentOf.set(at, parent);
    hung[parent]!.push(at);
  }

  const line = (at: number): readonly number[] => {
    const parent = parentOf.get(at);
    return parent === undefined ? [at] : [...line(parent), at];
  };
  const withAll = (at: number): number[] => [at, ...hung[at]!.flatMap(withAll)];
  const founders = byLevel.filter((at) => !parentOf.has(at));
  return { line, founder: (at) => line(at)[0]!, order: founders.flatMap(withAll) };
}
