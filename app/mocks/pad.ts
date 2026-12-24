/** The buttons of the pad the preview plays with, `?pad=<letters|shapes|positions>`; no pad means the keyboard. */
const FACES: Readonly<Record<string, string>> = {
  confirm: "south",
  cancel: "east",
  extra: "west",
  care: "north",
};
const MARKS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  letters: { south: "A", east: "B", west: "X", north: "Y" },
  shapes: { south: "@cross", east: "@circle", west: "@square", north: "@triangle" },
  positions: { south: "B", east: "A", west: "Y", north: "X" },
};
const NAMES: Readonly<Record<string, string>> = {
  menu: "Start",
  settings: "Back",
  tab_previous: "LB",
  tab_next: "RB",
};

export function padControl(action: string, face: string) {
  const position = FACES[action] ?? "";
  const symbol = MARKS[face]?.[position] ?? "";
  return {
    label: symbol.replace("@", "") || NAMES[action] || "Left stick",
    symbol,
    kind: position ? "face" : "key",
    face,
    touch: false,
    position,
  };
}
