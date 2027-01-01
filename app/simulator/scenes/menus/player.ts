import { FIELD, inBoth } from "../shared";
import { scene } from "../scene";

export const player = scene({
  id: "player",
  name: { en: "Player", es: "Jugador" },
  open: [...FIELD, "pause_menu"],
  backdrop: "city",
  back: "field",
  keys: inBoth("ArrowRight", "ArrowRight", "Enter"),
});
