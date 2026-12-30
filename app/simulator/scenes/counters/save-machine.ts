import { FIELD } from "../shared";
import { scene } from "../scene";

export const saveMachine = scene({
  id: "save-machine",
  name: { en: "Save machine", es: "Máquina de guardado" },
  open: [...FIELD, "save_machine"],
  backdrop: "inside",
  back: "field",
});
