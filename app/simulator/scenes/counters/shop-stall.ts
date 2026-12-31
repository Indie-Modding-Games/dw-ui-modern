import { FIELD } from "../shared";
import { scene } from "../scene";
import { LINES, shopCounter } from "../shop-counter";
import { HELD, MONEY } from "./shop-goods";

/** A stall shows what it has at once, buys nothing and closes when it is left. */
export const shopStall = scene({
  id: "shop-stall",
  name: { en: "Shop: a stall", es: "Tienda: un puesto" },
  open: [...FIELD, "shop_menu"],
  backdrop: "inside",
  back: "field",
  own: {
    setting: shopCounter({
      phase: "list",
      line: LINES.buy,
      money: MONEY,
      stock: ["main.item_names.0039"],
      held: HELD,
    }),
  },
});
