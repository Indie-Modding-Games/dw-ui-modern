import { FIELD } from "../shared";
import { scene } from "../scene";

export const techniques = scene({
  id: "techniques",
  name: { en: "Techniques", es: "Técnicas" },
  open: [...FIELD, "partner_menu"],
  backdrop: "city",
  back: "pause",
  keys: { pixel: ["ArrowRight"], astra: ["Enter"] },
});
