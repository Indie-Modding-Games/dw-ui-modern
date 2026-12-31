import { FIELD } from "../shared";
import { scene } from "../scene";
import { LINES, shopCounter } from "../shop-counter";
import { HELD, MONEY, STOCK } from "./shop-goods";

/** As the player who has the extras off asks for it. */
export const shopDescription = scene({
  id: "shop-description",
  name: { en: "Shop: an item", es: "Tienda: un objeto" },
  open: [...FIELD, "shop_menu"],
  backdrop: "inside",
  back: "field",
  own: {
    setting: {
      ...shopCounter({
        phase: "description",
        line: LINES.buy,
        money: MONEY,
        stock: STOCK,
        held: HELD,
      }),
      shop_extras: false,
    },
  },
});
