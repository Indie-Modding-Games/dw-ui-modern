import { FIELD } from "../shared";
import { scene } from "../scene";

export const bank = scene({
  id: "bank",
  name: { en: "Item keeper", es: "Guardián de objetos" },
  open: [...FIELD, "item_keeper"],
  backdrop: "inside",
  back: "field",
});
