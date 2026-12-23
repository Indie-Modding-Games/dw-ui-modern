import { act } from "../../contract/game";
import { type Option, shown, STYLE_ROW } from "./options";

/** The two sides of an option that has a style; a mix of both is neither. */
export const STYLES = ["classic", "retail"] as const;

/** A mix goes to the side the arrow points at; it is no choice of its own. */
function turnStyle(now: string, step: number): void {
  const [classic, retail] = STYLES;
  act("options.set_style", now === classic || (now !== retail && step > 0) ? retail : classic);
}

const STYLE: Option = {
  ...shown,
  name: STYLE_ROW,
  kind: "list",
  label: "pause_menu.style",
  help: "pause_menu.help.style",
  tab: "game",
  original: "classic",
  tagged: true,
  textOf: (value) => ({ key: value === "" ? "" : `pause_menu.style.${value}` }),
  turn: turnStyle,
};

/** The style and the options it moves, or nothing without one of them. */
export function styleGroup(options: readonly Option[]): readonly Option[] {
  const styled = options.filter((option) => option.styled);
  return styled.length > 0 ? [STYLE, ...styled] : [];
}

/** The options with something to see in both styles. */
const PICTURED = ["map_art", "item_art"] as const;
export type Pictured = (typeof PICTURED)[number];

/** Whose pictures go beside the list: the row's own, or for the style the first of its group's. */
export function picturedBy(row: Option, rows: readonly Option[]): Pictured | null {
  const candidates = row.name === STYLE_ROW ? rows : [row];
  return PICTURED.find((name) => candidates.some((option) => option.name === name)) ?? null;
}
