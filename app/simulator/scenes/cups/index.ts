import { group } from "../scene";
import { bracket } from "./bracket";
import { cupBattle } from "./cup-battle";
import { curling } from "./curling";
import { match } from "./match";
import { schedule } from "./schedule";

/** In the order of the panel. */
export const cups = group({
  id: "cups",
  name: { en: "Cups", es: "Torneos" },
  scenes: [schedule, bracket, match, cupBattle, curling],
});
