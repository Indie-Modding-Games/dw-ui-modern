import { FIELD } from "../shared";
import { scene } from "../scene";

export const collections = scene({
  id: "collections",
  name: { en: "Collections", es: "Colecciones" },
  open: [...FIELD, "collections"],
  backdrop: "city",
  back: "player",
});
