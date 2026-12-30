import { FIELD } from "../shared";
import { scene } from "../scene";

export const devMenu = scene({
  id: "dev-menu",
  name: { en: "Developer menu", es: "Menú de desarrollo" },
  open: [...FIELD, "dev_menu"],
  backdrop: "city",
  back: "field",
});
