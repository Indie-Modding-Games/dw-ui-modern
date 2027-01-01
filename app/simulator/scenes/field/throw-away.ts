import { FIELD } from "../shared";
import { scene } from "../scene";

export const throwAway = scene({
  id: "throw-away",
  name: { en: "Full bag", es: "Bolsa llena" },
  open: [...FIELD, "story_textbox", "discard_menu"],
  backdrop: "wild",
  back: "field",
});
