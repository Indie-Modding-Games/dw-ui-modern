import { FIELD } from "../shared";
import { scene } from "../scene";

export const bag = scene({
  id: "bag",
  name: { en: "Bag", es: "Bolsa" },
  open: [...FIELD, "partner_menu"],
  backdrop: "city",
  back: "pause",
});
