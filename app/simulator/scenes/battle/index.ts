import { group } from "../scene";
import { plainBattle } from "./battle";
import { battleBag } from "./battle-bag";
import { folderBattle } from "./folder-battle";

/** In the order of the panel. */
export const battle = group({
  id: "battle",
  name: { en: "Battle", es: "Combate" },
  scenes: [plainBattle, battleBag, folderBattle],
});
