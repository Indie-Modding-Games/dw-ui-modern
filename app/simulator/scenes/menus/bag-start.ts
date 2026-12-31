import { scene } from "../scene";
import { FIELD } from "../shared";

export const bagStart = scene({
  id: "bag-start",
  name: { en: "Bag: the first one", es: "Bolsa: la del inicio" },
  open: [...FIELD, "partner_menu"],
  backdrop: "city",
  back: "pause",
});
