import { FIELD } from "../shared";
import { scene } from "../scene";

export const care = scene({
  id: "care",
  name: { en: "Care", es: "Cuidados" },
  open: [...FIELD, "care_menu"],
  backdrop: "city",
  back: "field",
});
