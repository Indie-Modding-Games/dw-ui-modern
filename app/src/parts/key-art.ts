import type { Control } from "../contract/game";

const TOUCH: Readonly<Record<string, string>> = {
  south: "/ui/touch/icon_accept.png",
  east: "/ui/touch/icon_back.png",
  north: "/ui/touch/icon_player.png",
};

export const isFace = ({ kind }: Control): boolean => kind === "face";

/** The white sign a face button has in place of its name; "" when its name is its letter. */
export function signOf({ kind, face, touch, position, symbol }: Control): string {
  if (kind !== "face") return "";
  if (face === "shapes") return `glyph/modern/${symbol}`;
  if (face !== "positions") return "";
  return (touch && TOUCH[position]) || `glyph/modern/@${position}`;
}

/** The whole button or cap in small, as pixel art. */
export const smallOf = ({ kind, symbol }: Control): string =>
  symbol === "" ? "" : `glyph/classic/${kind === "face" ? "button" : "cap"}/${symbol}/0`;

const WAYS = ["up", "right", "down", "left"];

/** The white arrow of a key of a direction or a side of the cross; "" for any other. */
export function arrowOf({ symbol }: Control): string {
  const way = WAYS.find((name) => symbol === `@${name}` || symbol === `@dpad_${name}`);
  return way ? `glyph/modern/@${way}` : "";
}
