import arena from "./pictures/arena.svg";
import battle from "./pictures/battle.svg";
import city from "./pictures/city.svg";
import inside from "./pictures/inside.svg";
import island from "./pictures/island.svg";
import medal from "./pictures/medal.svg";
import minimap from "./pictures/minimap.svg";
import partner from "./pictures/partner.svg";
import person from "./pictures/player.svg";
import saving from "./pictures/saving.svg";
import wild from "./pictures/wild.svg";

/** What stands for the game's world behind the screens. */
export const BACKDROPS = { none: "", arena, battle, city, inside, island, wild } as const;
export type Backdrop = keyof typeof BACKDROPS;

/** What stands for the pictures that the game draws while it runs, which screens ask for by name. */
const DRAWN: Readonly<Record<string, string>> = {
  "host:minimap": minimap,
  "host:runtime/medal-figure": medal,
  "host:runtime/partner-portrait": partner,
  "host:runtime/player-portrait": person,
  "host:runtime/save-figure": saving,
};

/** Called where Orion gives an element its picture (DOM_EDITS of vite.simulator.config.ts). */
export function standIns(): void {
  Object.assign(globalThis, { __simulatorPicture: (source: string) => DRAWN[source] ?? source });
}
