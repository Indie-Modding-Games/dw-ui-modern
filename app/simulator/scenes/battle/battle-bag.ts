import { scene } from "../scene";

export const battleBag = scene({
  id: "battle-bag",
  name: { en: "Bag in a battle", es: "Bolsa en combate" },
  open: ["battle", "partner_menu"],
  backdrop: "battle",
  back: "battle",
});
