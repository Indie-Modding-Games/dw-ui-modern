import type { Slots } from "./slot-texts";

export interface SlotRow {
  kind: "slot" | "autosave";
  number: number;
  /** Its place in the game's list; none when the slot has nothing to choose. */
  entry?: number;
}

/** Every slot of the game, and the old autosaves while there are any. */
export function slotRows(slots: Slots, count: number, manual: number, isNew: boolean): SlotRow[] {
  const listed = Array.from({ length: count }, (_, entry) => ({
    kind: slots.kind.text(`${entry}`) === "autosave" ? ("autosave" as const) : ("slot" as const),
    number: slots.number.number(`${entry}`),
    entry,
  }));
  const own = Array.from({ length: manual }, (_, at): SlotRow => {
    const number = at + 1;
    const found = listed.find((row) => row.kind === "slot" && row.number === number);
    return found ?? { kind: "slot", number };
  });
  return isNew ? own : [...own, ...listed.filter((row) => row.kind === "autosave")];
}

/** A slot with nothing to choose, or a save that this game cannot go on with. */
export function isDimmed(slots: Slots, row: SlotRow, mode: string): boolean {
  if (row.entry === undefined) return true;
  const state = slots.state.text(`${row.entry}`);
  return mode === "continue" && (state === "newer" || state === "pack");
}
