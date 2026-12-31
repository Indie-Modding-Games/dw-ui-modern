import { scene } from "../scene";

const NOTHING_RANDOM = {
  "new_game_randomizer.active": false,
  "new_game_randomizer.code": "PJZWF7PX-00",
  "new_game_randomizer.draft": "",
  "new_game_randomizer.drops": false,
  "new_game_randomizer.editing": false,
  "new_game_randomizer.enemies": false,
  "new_game_randomizer.evolutions": false,
  "new_game_randomizer.invalid": false,
  "new_game_randomizer.items": false,
  "new_game_randomizer.learn": "original",
  "new_game_randomizer.revision": 1,
  "new_game_randomizer.seed": "PJZWF7PX",
  "new_game_randomizer.starter": false,
} as const;

/** The game asks for it as two screens, one after the other: the rules, and then the randomizer with the seed. */
export const newGame = scene({
  id: "new-game",
  name: { en: "New game", es: "Partida nueva" },
  open: ["new_game_rules"],
  backdrop: "none",
  back: "modes",
  own: { setting: NOTHING_RANDOM },
});
