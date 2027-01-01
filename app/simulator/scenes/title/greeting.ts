import { scene } from "../scene";

export const greeting = scene({
  id: "greeting",
  name: { en: "Greeting", es: "Bienvenida" },
  open: ["story_textbox"],
  backdrop: "none",
  back: "title",
});
