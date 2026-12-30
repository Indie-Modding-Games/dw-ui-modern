import { FIELD } from "../shared";
import { scene } from "../scene";

export const cardPacks = scene({
  id: "card-packs",
  name: { en: "Cards of the packs", es: "Cartas de los sobres" },
  open: [...FIELD, "money_box", "card_shop"],
  backdrop: "inside",
  back: "field",
});
