import { FIELD } from "../shared";
import { scene } from "../scene";

export const tradeAsk = scene({
  id: "trade-ask",
  name: { en: "Trade: the question", es: "Trueque: la pregunta" },
  open: [...FIELD, "trade_menu"],
  backdrop: "wild",
  back: "trade",
});
