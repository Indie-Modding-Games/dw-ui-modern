import { FIELD } from "../shared";
import { scene } from "../scene";

export const curling = scene({
  id: "curling",
  name: { en: "Curling", es: "Curling" },
  open: [...FIELD, "curling_hud"],
  backdrop: "arena",
});
