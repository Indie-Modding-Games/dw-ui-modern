import { Mark } from "../Mark";
import { PackIcon } from "../PackIcon";
import type { Rect } from "../Sprite";

const CELL = { width: 48, height: 45 };
const COLUMNS = 20;
/** The rows of the orders, and the cells before the first one. */
const ROWS = [120, 168, 213];
const BEFORE = 17;
/** The orders of the sheet, two pictures each. */
const ORDERS = [
  ...Array.from({ length: 7 }, (_, at) => `command-${at + 1}`),
  ...Array.from({ length: 7 }, (_, at) => `special-${at}`),
];

function cellOf(at: number): Rect {
  const cell = BEFORE + at;
  const top = ROWS[Math.floor(cell / COLUMNS)] ?? 0;
  return [(cell % COLUMNS) * CELL.width, top, CELL.width, CELL.height];
}

interface OrderIconProps {
  icon: string;
  /** The picture of an order that a pack adds, in place of the sheet's. */
  image: string;
  blink: boolean;
  /** How wide it is, in dp. */
  size?: number;
}

/** The picture of an order. */
export function OrderIcon({ icon, image, blink, size = CELL.width }: OrderIconProps) {
  if (image !== "") return <PackIcon icon={image} rect="" size={size} />;
  const at = ORDERS.indexOf(icon);
  if (at < 0) return null;
  return <Mark rect={cellOf(2 * at + (blink ? 1 : 0))} scale={size / CELL.width} />;
}
