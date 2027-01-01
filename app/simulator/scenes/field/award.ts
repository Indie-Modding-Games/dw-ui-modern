import { FIELD } from "../shared";
import { scene } from "../scene";

export const award = scene({
  id: "award",
  name: { en: "Medal won", es: "Medalla ganada" },
  open: [...FIELD, "award_notice"],
  backdrop: "inside",
});
