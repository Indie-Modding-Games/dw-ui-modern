import { FIELD } from "../shared";
import { scene } from "../scene";

export const status = scene({
  id: "status",
  name: { en: "Partner", es: "Compañero" },
  open: [...FIELD, "partner_menu"],
  backdrop: "city",
  back: "pause",
});
