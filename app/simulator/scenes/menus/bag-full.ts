import { bagSlots, type Held } from "../bag-slots";
import { scene } from "../scene";
import { FIELD } from "../shared";

/** More than the window shows, with the kinds spread and some of no kind. */
const HELD: readonly Held[] = [
  [0, 5],
  [38, 12],
  [4, 4],
  [14, 3],
  [1, 3],
  [48, 2],
  [8, 1],
  [5, 2],
  [2, 2],
  null,
  [15, 2],
  [44, 6],
  [7, 1],
  [13, 4],
  [39, 2],
  [6, 1],
  [22, 1],
  [52, 1],
  [3, 1],
  [32, 3],
  [53, 1],
  [9, 1],
  [17, 1],
  [121, 2],
  null,
  [55, 1],
  [41, 3],
  [71, 1],
  [116, 1],
  [123, 1],
];

export const bagFull = scene({
  id: "bag-full",
  name: { en: "Bag: the largest", es: "Bolsa: la más grande" },
  open: [...FIELD, "partner_menu"],
  backdrop: "city",
  back: "pause",
  own: { setting: bagSlots(30, HELD) },
});
