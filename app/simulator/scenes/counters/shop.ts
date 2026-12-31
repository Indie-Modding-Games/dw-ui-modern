import { FIELD } from "../shared";
import { scene } from "../scene";
import { LINES, shopCounter } from "../shop-counter";
import { HELD, MONEY, STOCK } from "./shop-goods";

export const shop = scene({
  id: "shop",
  name: { en: "Shop", es: "Tienda" },
  open: [...FIELD, "shop_menu"],
  backdrop: "inside",
  back: "field",
  own: {
    setting: shopCounter({
      phase: "talk",
      line: LINES.greeting,
      money: MONEY,
      stock: STOCK,
      held: HELD,
    }),
  },
});
