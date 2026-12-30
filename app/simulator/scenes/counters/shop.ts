import { FIELD } from "../shared";
import { scene } from "../scene";

export const shop = scene({
  id: "shop",
  name: { en: "Shop", es: "Tienda" },
  open: [...FIELD, "shop_menu"],
  backdrop: "inside",
  back: "field",
});
