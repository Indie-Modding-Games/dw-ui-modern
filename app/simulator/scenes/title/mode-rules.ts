import { scene } from "../scene";

export const modeRules = scene({
  id: "mode-rules",
  name: { en: "New game: rules", es: "Partida nueva: reglas" },
  open: ["new_game_rules"],
  backdrop: "none",
  back: "modes",
});
