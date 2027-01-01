import { FIELD } from "../shared";
import { scene } from "../scene";

export const pause = scene({
  id: "pause",
  name: { en: "Pause", es: "Pausa" },
  open: [...FIELD, "pause_menu"],
  backdrop: "city",
  back: "field",
});
