import { scene } from "../scene";

export const titleMenu = scene({
  id: "title",
  name: { en: "Main menu", es: "Menú principal" },
  open: ["main_menu"],
  backdrop: "none",
});
