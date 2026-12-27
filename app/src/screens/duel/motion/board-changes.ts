import { type StateKey, subscribe } from "@adoriona/orion-host";
import { useSyncExternalStore } from "react";

const CARDS = [
  "hand.<n>",
  "side.<n>.active",
  "side.<n>.played",
  "side.<n>.discard_top",
  "side.<n>.below.<n>",
  "side.<n>.points_card.<n>",
];
const OF_A_CARD = ["<id>", "kind", "picture", "attack.<n>"];
const OF_A_SIDE = [
  "attack.<n>",
  "back",
  "below.count",
  "choice",
  "deck",
  "discard",
  "hand",
  "hp",
  "hp_full",
  "hp_lost",
  "points",
  "points_card.count",
  "wins",
];
/** All that `readBoard` reads, and where the cursor is. */
const READ = [
  ...["note.kind", "note.side", "notes", "round", "step", "stage", "choosing"],
  ...["spot", "spot.slot", "button"],
  ...CARDS.flatMap((card) => OF_A_CARD.map((part) => `${card}.${part}`)),
  ...OF_A_SIDE.map((part) => `side.<n>.${part}`),
];

let changes = 0;

function follow(listener: () => void): () => void {
  const told = () => {
    changes += 1;
    listener();
  };
  const leaves = READ.map((name) => subscribe(`setting.card_duel.${name}` as StateKey, told));
  return () => {
    for (const leave of leaves) leave();
  };
}

/** Counts the changes of the table, to draw again after any of them. */
export const useBoardChanges = (): number => useSyncExternalStore(follow, () => changes);
