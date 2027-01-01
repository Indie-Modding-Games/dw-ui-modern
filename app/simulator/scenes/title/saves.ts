import { scene } from "../scene";

export const saves = scene({
  id: "saves",
  name: { en: "Saved games", es: "Partidas" },
  open: ["save_slots"],
  backdrop: "none",
  back: "title",
});
