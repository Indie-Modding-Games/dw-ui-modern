import { group } from "../scene";
import { greeting } from "./greeting";
import { modeRules } from "./mode-rules";
import { modes } from "./modes";
import { naming } from "./naming";
import { options } from "./options";
import { randomizer } from "./randomizer";
import { saves } from "./saves";
import { slotsAsk } from "./slots-ask";
import { titleMenu } from "./title";

/** In the order of the panel. */
export const title = group({
  id: "title",
  name: { en: "Title", es: "Título" },
  scenes: [titleMenu, saves, slotsAsk, modes, modeRules, randomizer, greeting, naming, options],
});
