import { FIELD } from "../shared";
import { scene } from "../scene";

const need = (name: string, filter = "", urgent = false) => ({
  need: name,
  filter,
  urgent,
  slot: null as number | null,
  item: "",
  item_count: 0,
});

/** Each kind of need: with something in the bag, to spend here, to scold and only to know. */
const NEEDS = [
  need("toilet", "", true),
  need("hunger", "food", true),
  { ...need("toilet"), slot: 3, item: "main.item_names.0032", item_count: 2 },
  need("low_hp", "hp"),
  need("injured", "medicine"),
  need("scold"),
  need("sleep"),
];

export const careNeeds = scene({
  id: "care-needs",
  name: { en: "Care: with needs", es: "Cuidados: con necesidades" },
  open: [...FIELD, "care_menu"],
  backdrop: "city",
  back: "field",
  own: { query: { "partner.care[]": { rows: NEEDS, urgent: true } } },
});
