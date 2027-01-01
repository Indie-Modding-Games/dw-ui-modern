import { FIELD } from "../shared";
import { scene } from "../scene";

export const trade = scene({
  id: "trade",
  name: { en: "Trade", es: "Trueque" },
  open: [...FIELD, "trade_menu"],
  backdrop: "wild",
  back: "field",
});
