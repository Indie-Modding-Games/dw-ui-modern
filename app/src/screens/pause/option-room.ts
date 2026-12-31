import { type PerSkin, useSkin } from "../../skins/use-skin";
import { useLetters } from "../../parts/FitLabel";
import { textWidth } from "../../parts/text-width";
import type { Option } from "../../contract/screens/pause_menu/options";

/** What the list and its rows take, in dp. */
interface ListSizes {
  /** The list beside what a row does, over it, and for a finger. */
  beside: number;
  over: number;
  touch: number;
  /** The bar at its side with the space before it, and what a row has around its text and its value. */
  bar: number;
  around: number;
  arrow: number;
  /** The least a value takes, the box of a switch, and the bar of a number with its value. */
  value: number;
  box: number;
  range: number;
  /** The height of a row with its space, and for a finger that and an arrow. */
  row: number;
  touchRow: number;
  touchArrow: number;
  /** The line before the rows of a style. */
  styled: number;
}

const SIZES: PerSkin<ListSizes> = {
  pixel: {
    beside: 616,
    over: 890,
    touch: 934,
    bar: 18,
    around: 70,
    arrow: 26,
    value: 208,
    box: 76,
    range: 260,
    row: 29,
    touchRow: 54,
    touchArrow: 56,
    styled: 24,
  },
  astra: {
    beside: 640,
    over: 916,
    touch: 938,
    bar: 12,
    around: 32,
    arrow: 36,
    value: 240,
    box: 96,
    range: 240,
    row: 36,
    touchRow: 54,
    touchArrow: 56,
    styled: 24,
  },
};

export type Place = "beside" | "over" | "touch";

export interface OptionRoom {
  /** The width of the list, and of a value of the column that its rows share. */
  list: number;
  value: number;
  /** The width of a switch or a value with the arrows' places, so that every value is in one column. */
  control: number;
  row: number;
  labelOf: (option: Option) => number;
}

/** The room of the rows of a tab; `longest` is the widest value that its rows can read now. */
export function useOptionRoom(
  place: Place,
  scrolls: boolean,
  texts: readonly string[],
): OptionRoom {
  const sizes = useSkin(SIZES);
  const [{ face, size }] = useLetters();
  const widest = Math.max(0, ...texts.map((text) => textWidth(text, face) * size));
  const value = Math.max(sizes.value, Math.ceil(widest));
  const arrow = place === "touch" ? sizes.touchArrow : sizes.arrow;
  const control = value + 2 * arrow;
  const list = sizes[place] - (scrolls ? sizes.bar : 0);
  const taken = ({ kind }: Option) => {
    if (kind === "range") return sizes.range + 2 * arrow;
    return kind === "toggle" ? (control + sizes.box) / 2 : control;
  };
  const labelOf = (option: Option) =>
    list - sizes.around - taken(option) - (option.styled ? sizes.styled : 0);
  const row = place === "touch" ? sizes.touchRow : sizes.row;
  return { list, value, control, row, labelOf };
}
