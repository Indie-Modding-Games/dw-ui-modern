import { PackIcon } from "../../../../parts/PackIcon";

const SHEET = "/texture/etcdat/item?palette=0";
const ACROSS = 16;
const CELL = 16;
/** The items of the original are named by their number, which is also their place in the sheet of drawings. */
const NUMBERED = /^main\.item_names\.(\d+)$/;
const ADDED = /^game\.item_names\.(\w+)$/;
/** Those that the game added with the picture of another one. */
const LENT: Readonly<Record<string, number>> = { steel_heart: 111, blood_moon: 112 };

interface ItemIconProps {
  /** The key of its name, for where the game sends no picture with the item. */
  name: string;
  size: number;
}

export function ItemIcon({ name, size }: ItemIconProps) {
  const added = ADDED.exec(name)?.[1] ?? "";
  const number = NUMBERED.exec(name)?.[1] ?? LENT[added];
  if (number === undefined) {
    return <PackIcon icon={added && `/ui/items/${added}.png`} rect="" size={size} />;
  }
  const [column, row] = [Number(number) % ACROSS, Math.floor(Number(number) / ACROSS)];
  const rect = `${column * CELL} ${row * CELL} ${CELL} ${CELL}`;
  // Only the drawings can be told by the number: the game's own ones also need a palette.
  return <PackIcon icon={SHEET} rect={rect} size={size} style="retail" />;
}
