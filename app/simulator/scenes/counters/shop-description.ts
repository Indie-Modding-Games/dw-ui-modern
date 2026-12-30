import { FIELD } from "../shared";
import { scene } from "../scene";

export const shopDescription = scene({
  id: "shop-description",
  name: { en: "Shop: an item", es: "Tienda: un objeto" },
  open: [...FIELD, "shop_menu"],
  backdrop: "inside",
  back: "field",
});
