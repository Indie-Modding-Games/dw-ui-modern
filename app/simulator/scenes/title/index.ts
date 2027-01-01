import { group } from "../scene";
import { greeting } from "./greeting";
import { modes } from "./modes";
import { naming } from "./naming";
import { newGame } from "./new-game";
import { options } from "./options";
import { saves } from "./saves";
import { slotsAsk } from "./slots-ask";
import { titleMenu } from "./title";

/** In the order of the panel. */
export const title = group({
  id: "title",
  name: { en: "Title", es: "Título" },
  scenes: [titleMenu, saves, slotsAsk, modes, newGame, greeting, naming, options],
});
