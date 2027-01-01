import { scene } from "../scene";

export const slotsAsk = scene({
  id: "slots-ask",
  name: { en: "A question", es: "Una pregunta" },
  open: ["save_slots", "dialog"],
  backdrop: "none",
  back: "saves",
});
