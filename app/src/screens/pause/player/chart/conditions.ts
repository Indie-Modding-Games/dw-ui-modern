import { GATE, type Requirements, type Row, SPECIAL, type Words } from "./requirements";

/** One of the things a form asks, which counts as a point whatever there is in it. */
export interface Condition {
  title: Words;
  asks: readonly { words: Words; met?: boolean }[];
  met?: boolean;
}

export interface Conditions {
  /** Enough with some of them: see `PASSES`. */
  each: readonly Condition[];
  /** What is always needed, however many of the others are met. */
  must: readonly Row[];
  /** What is no condition: from when it is checked, or that it always happens. */
  notes: readonly Row[];
  /** It asks nothing that the game could tell. */
  special: boolean;
}

/** How many of them are enough where the game does not say, which it only does of the partner's next forms. */
export const PASSES = 3;

/** The range of a group that is one thing by itself, as the weight, comes after its name. */
const ownAsk = ({ words: { after = "" }, met }: Row) =>
  after.trim() === "" ? [] : [{ words: { key: "", after: after.trim() }, met }];

/** The lines of a requirement put together as the game scores them. */
export function conditionsOf({ rows }: Requirements): Conditions {
  const each: { title: Words; asks: Condition["asks"][number][]; met?: boolean }[] = [];
  const isMust = ({ words }: Row) => words.key === GATE;
  for (const row of rows.filter((one) => !isMust(one))) {
    if (row.look === "group") {
      each.push({ title: { ...row.words, after: "" }, asks: ownAsk(row), met: row.met });
    } else if (row.look === "item") {
      each.at(-1)?.asks.push({ words: row.words, met: row.met });
    }
  }
  const notes = rows.filter(({ look }) => look === "plain");
  return {
    each,
    must: rows.filter(isMust),
    notes,
    special: notes.some(({ words }) => words.key === SPECIAL),
  };
}
