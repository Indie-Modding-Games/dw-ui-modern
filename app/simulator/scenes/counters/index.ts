import { group } from "../scene";
import { bank } from "./bank";
import { cardPacks } from "./card-packs";
import { cardShop } from "./card-shop";
import { haggle } from "./haggle";
import { jobRules } from "./job-rules";
import { saveMachine } from "./save-machine";
import { shop } from "./shop";
import { shopDescription } from "./shop-description";
import { shopStall } from "./shop-stall";
import { trade } from "./trade";
import { tradeAsk } from "./trade-ask";

/** In the order of the panel. */
export const counters = group({
  id: "counters",
  name: { en: "Shops and counters", es: "Tiendas y mostradores" },
  scenes: [
    shop,
    shopDescription,
    shopStall,
    cardShop,
    cardPacks,
    trade,
    tradeAsk,
    bank,
    saveMachine,
    jobRules,
    haggle,
  ],
});
