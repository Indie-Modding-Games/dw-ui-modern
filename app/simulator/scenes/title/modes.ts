import { scene } from "../scene";

export const modes = scene({
  id: "modes",
  name: { en: "New game: mode", es: "Partida nueva: modo" },
  open: ["new_game_mode"],
  backdrop: "none",
  back: "title",
  // The recording has a third mode, of a mod for the tests.
  own: { setting: { "new_game_mode.count": 2 } },
});
