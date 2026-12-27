/** The buttons of the pad the preview plays with, `?pad=<letters|shapes|positions|touch>`; no pad means the keyboard. */
const FACES: Readonly<Record<string, string>> = {
  confirm: "south",
  cancel: "east",
  extra: "west",
  care: "north",
  map_goal: "north",
  map_filters: "west",
  card_look: "west",
  deck_remove: "west",
  deck_side: "north",
};
const MARKS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  letters: { south: "A", east: "B", west: "X", north: "Y" },
  shapes: { south: "@cross", east: "@circle", west: "@square", north: "@triangle" },
  positions: { south: "B", east: "A", west: "Y", north: "X" },
};
/** The other buttons: their name, then what a small cap has. */
const OTHERS: Readonly<Record<string, readonly [label: string, symbol: string, kind: string]>> = {
  menu: ["Start", "@menu", "button"],
  settings: ["Back", "@view", "button"],
  tab_previous: ["LB", "LB", "button"],
  tab_next: ["RB", "RB", "button"],
  map_zoom_out: ["Left trigger", "LT", "stick"],
  map_zoom_in: ["Right trigger", "RT", "stick"],
  map_home: ["Left stick press", "LS", "button"],
  map_search: ["Right stick press", "RS", "button"],
  map_legend: ["Back", "@view", "button"],
  card_redraw: ["RB", "RB", "button"],
  deck_filters: ["Left trigger", "LT", "stick"],
  deck_complete: ["Right stick press", "RS", "button"],
  deck_menu: ["Right trigger", "RT", "stick"],
  battle_stance_aggressive: ["D-pad up", "@dpad_up", "button"],
  battle_stance_hold: ["D-pad left", "@dpad_left", "button"],
  battle_stance_distance: ["D-pad right", "@dpad_right", "button"],
  battle_stance_defend: ["D-pad down", "@dpad_down", "button"],
  battle_target: ["RB", "RB", "button"],
};
/** No action, or one that only a key gives. */
const BUTTONLESS = /^$|^battle_slot_/;
const STICK = ["Left stick", "LS", "stick"] as const;
const NO_BUTTON = ["", "", ""] as const;

export function padControl(action: string, given: string) {
  const touch = given === "touch";
  const face = touch ? "positions" : given;
  const position = FACES[action] ?? "";
  const mark = MARKS[face]?.[position] ?? "";
  const [label, symbol, kind] = position
    ? [mark.replace("@", ""), mark, "face"]
    : (OTHERS[action] ?? (BUTTONLESS.test(action) ? NO_BUTTON : STICK));
  return { label, symbol, kind, face, touch, position };
}
