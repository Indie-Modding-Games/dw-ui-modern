import { scene } from "../scene";

export const randomizer = scene({
  id: "randomizer",
  name: { en: "New game: randomizer", es: "Partida nueva: aleatorio" },
  open: ["new_game_randomizer"],
  backdrop: "none",
  back: "mode-rules",
});
