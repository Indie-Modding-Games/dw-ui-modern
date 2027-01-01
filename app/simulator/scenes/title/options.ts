import { scene } from "../scene";

export const options = scene({
  id: "options",
  name: { en: "Options", es: "Opciones" },
  open: ["main_menu", "pause_menu"],
  backdrop: "none",
  back: "title",
  // Opened at the title, they are a page of the pause menu.
  own: { setting: { "pause_menu.at_title": true, "pause_menu.start_page": "options" } },
});
