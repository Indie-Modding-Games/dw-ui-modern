import { CUP_YEAR } from "./cup-year";
import { scene } from "../scene";

export const calendar = scene({
  id: "calendar",
  name: { en: "Calendar", es: "Calendario" },
  open: ["calendar"],
  backdrop: "none",
  back: "pause",
  own: CUP_YEAR,
});
