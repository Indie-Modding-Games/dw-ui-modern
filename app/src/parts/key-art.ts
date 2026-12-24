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

/** What a small flat cap has inside: a short name, a white sign after it, or both. */
export interface Cap {
  text: string;
  sign: string;
}

/** A stick that is pressed, which some families name as the stick that is tilted. */
const isPressedStick = ({ kind, symbol }: Control): boolean =>
  kind === "button" && /^[LR]S$/.test(symbol);

export function capOf(control: Control): Cap {
  const { symbol } = control;
  if (symbol.startsWith("@"))
    return { text: "", sign: arrowOf(control) || `glyph/modern/${symbol}` };
  return { text: symbol, sign: isPressedStick(control) ? "glyph/modern/@down" : "" };
}
