import { group } from "../scene";
import { bag } from "./bag";
import { bagFull } from "./bag-full";
import { bagStart } from "./bag-start";
import { calendar } from "./calendar";
import { care } from "./care";
import { careNeeds } from "./care-needs";
import { collections } from "./collections";
import { collectionsCups } from "./collections-cups";
import { map } from "./map";
import { pause } from "./pause";
import { pauseFull } from "./pause-full";
import { player } from "./player";
import { playerAll } from "./player-all";
import { playerCrowd } from "./player-crowd";
import { playerFull } from "./player-full";
import { status } from "./status";
import { techniques } from "./techniques";

/** In the order of the panel. */
export const menus = group({
  id: "menus",
  name: { en: "Menus", es: "Menús" },
  scenes: [
    pause,
    pauseFull,
    status,
    techniques,
    bag,
    bagFull,
    bagStart,
    player,
    playerFull,
    playerAll,
    playerCrowd,
    care,
    careNeeds,
    collections,
    collectionsCups,
    calendar,
    map,
  ],
});
