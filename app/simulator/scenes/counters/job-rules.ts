import { FIELD } from "../shared";
import { scene } from "../scene";

export const jobRules = scene({
  id: "job-rules",
  name: { en: "Shop job: rules", es: "Trabajo en la tienda: reglas" },
  open: [...FIELD, "shop_haggle", "shop_job_rules"],
  backdrop: "wild",
  back: "field",
});
