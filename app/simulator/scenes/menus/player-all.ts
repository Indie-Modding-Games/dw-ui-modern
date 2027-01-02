import { scene } from "../scene";
import { playerFull } from "./player-full";

// Who is on the chart, and who is known, is in the data: see tools/simulator/species.py.
const { query, setting } = playerFull.own;
const { "player.chart.raised": _, ...rest } = setting;

/** With every species that the rules of the game can add. */
export const playerAll = scene({
  id: "player-all",
  name: { en: "Player: every species", es: "Jugador: todas las especies" },
  open: playerFull.open,
  backdrop: playerFull.backdrop,
  back: playerFull.back,
  keys: playerFull.keys,
  own: { query, setting: rest },
});
