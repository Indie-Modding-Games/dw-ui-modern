import { FIELD, inBoth } from "../shared";
import { scene } from "../scene";

export const collectionsCups = scene({
  id: "collections-cups",
  name: { en: "Collections: cups", es: "Colecciones: copas" },
  open: [...FIELD, "collections"],
  backdrop: "city",
  back: "player",
  keys: inBoth("e"),
});
