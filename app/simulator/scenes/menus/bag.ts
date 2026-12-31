import { bagSlots, type Held } from "../bag-slots";
import { scene } from "../scene";
import { FIELD } from "../shared";

/** Every kind that the bag tells apart, out of order, as a player leaves them. */
const HELD: readonly Held[] = [
  [0, 5],
  [4, 4],
  [1, 3],
  [14, 3],
  [38, 12],
  [5, 2],
  [2, 2],
  null,
  [7, 1],
  [6, 1],
  [8, 1],
  [44, 6],
  [13, 4],
  [39, 2],
  [15, 2],
  [22, 1],
  [52, 1],
  [32, 3],
];

export const bag = scene({
  id: "bag",
  name: { en: "Bag", es: "Bolsa" },
  open: [...FIELD, "partner_menu"],
  backdrop: "city",
  back: "pause",
  own: { setting: bagSlots(20, HELD) },
});
