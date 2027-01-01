import { scene } from "../scene";
import { FIELD } from "../shared";

/** With all that the menu may offer: the cleaning kit, the notebook, and a rod by the water. */
export const pauseFull = scene({
  id: "pause-full",
  name: { en: "Pause: every entry", es: "Pausa: todas las entradas" },
  open: [...FIELD, "pause_menu"],
  backdrop: "city",
  back: "field",
  own: {
    setting: {
      "notebook.owned": true,
      "pause_menu.fishing": 2,
      "pause_menu.sleep_enabled": true,
    },
    query: {
      "carer.state[]": {
        bag: 2,
        capacity: 5,
        hint: "",
        hint_angle: 0,
        hint_x: -1,
        hint_y: -1,
        kit: true,
        level: 1,
        level_from: 0,
        level_key: "poop_care.level.novice",
        next: 100,
        popup: 0,
        popup_revision: 0,
        progress: 40,
        prompt: "",
        prompt_x: -1,
        prompt_y: -1,
        score: 40,
        streak: 1,
        streak_next: 3,
        title: false,
      },
    },
  },
});
