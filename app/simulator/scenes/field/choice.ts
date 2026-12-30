import { FIELD } from "../shared";
import { scene } from "../scene";

export const choice = scene({
  id: "choice",
  name: { en: "A choice", es: "Una elección" },
  open: [...FIELD, "money_box", "story_textbox"],
  backdrop: "inside",
  back: "field",
});
