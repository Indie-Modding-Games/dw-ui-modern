import { scene } from "../scene";
import { playerFull } from "./player-full";

// Who is on the chart, and who is known, is in the data: see tools/simulator/species.py.
const { query, setting } = playerFull.own;
const { "player.chart.raised": _, ...rest } = setting;

/** With as many species as many packs would bring. */
export const playerCrowd = scene({
  id: "player-crowd",
  name: { en: "Player: over 250 Digimon", es: "Jugador: más de 250 Digimon" },
  open: playerFull.open,
  backdrop: playerFull.backdrop,
  back: playerFull.back,
  keys: playerFull.keys,
  own: { query, setting: rest },
});
