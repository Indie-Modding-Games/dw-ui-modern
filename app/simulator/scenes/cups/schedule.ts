import { FIELD } from "../shared";
import { scene } from "../scene";

export const schedule = scene({
  id: "schedule",
  name: { en: "Schedule", es: "Programa" },
  open: [...FIELD, "tournament_schedule"],
  backdrop: "inside",
  back: "field",
});
