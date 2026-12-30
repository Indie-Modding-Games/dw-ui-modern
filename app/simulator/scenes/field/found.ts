import { FIELD } from "../shared";
import { scene } from "../scene";

export const found = scene({
  id: "found",
  name: { en: "Found item", es: "Objeto encontrado" },
  open: [...FIELD, "field_item_notice"],
  backdrop: "wild",
});
