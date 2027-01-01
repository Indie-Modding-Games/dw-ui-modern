import { FIELD } from "../shared";
import { scene } from "../scene";

export const cardShop = scene({
  id: "card-shop",
  name: { en: "Card shop", es: "Tienda de cartas" },
  open: [...FIELD, "money_box", "card_shop"],
  backdrop: "inside",
  back: "field",
});
