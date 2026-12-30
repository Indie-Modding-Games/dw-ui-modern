import arena from "./pictures/arena.svg";
import battle from "./pictures/battle.svg";
import city from "./pictures/city.svg";
import inside from "./pictures/inside.svg";
import island from "./pictures/island.svg";
import wild from "./pictures/wild.svg";

/** What stands for the game's world behind the screens. */
export const BACKDROPS = { none: "", arena, battle, city, inside, island, wild } as const;
export type Backdrop = keyof typeof BACKDROPS;
