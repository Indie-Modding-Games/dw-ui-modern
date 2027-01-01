import { FIELD } from "../shared";
import { scene } from "../scene";

export const talk = scene({
  id: "talk",
  name: { en: "Talk", es: "Conversación" },
  open: [...FIELD, "story_textbox"],
  backdrop: "wild",
});
