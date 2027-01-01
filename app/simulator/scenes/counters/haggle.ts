import { FIELD } from "../shared";
import { scene } from "../scene";

export const haggle = scene({
  id: "haggle",
  name: { en: "Shop job: a customer", es: "Trabajo en la tienda: un cliente" },
  open: [...FIELD, "shop_haggle"],
  backdrop: "wild",
  back: "field",
});
