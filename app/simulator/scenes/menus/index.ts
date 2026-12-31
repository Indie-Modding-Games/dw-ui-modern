import { group } from "../scene";
import { bag } from "./bag";
import { bagFull } from "./bag-full";
import { calendar } from "./calendar";
import { care } from "./care";
import { careNeeds } from "./care-needs";
import { collections } from "./collections";
import { collectionsCups } from "./collections-cups";
import { map } from "./map";
import { pause } from "./pause";
import { player } from "./player";
import { status } from "./status";
import { techniques } from "./techniques";

/** In the order of the panel. */
export const menus = group({
  id: "menus",
  name: { en: "Menus", es: "Menús" },
  scenes: [
    pause,
    status,
    techniques,
    bag,
    bagFull,
    player,
    care,
    careNeeds,
    collections,
    collectionsCups,
    calendar,
    map,
  ],
});
