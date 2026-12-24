import sheet from "../../assets/battle_commands.png";
import { PackIcon } from "../../parts/PackIcon";
import { Sprite } from "../../parts/Sprite";

const CELL = { width: 96, height: 90 };
/** The orders of the sheet from left to right; the second frame of each one is below it. */
const ORDERS = [
  ...Array.from({ length: 7 }, (_, at) => `command-${at + 1}`),
  ...Array.from({ length: 7 }, (_, at) => `special-${at}`),
];
const SHEET = { src: sheet, width: CELL.width * ORDERS.length, height: CELL.height * 2 };
const SIDE = 42;

interface OrderIconProps {
  icon: string;
  /** The picture of an order that a pack adds, in place of the sheet's. */
  image: string;
  blink: boolean;
}

/** The picture of an order on the strip of a match. */
export function OrderIcon({ icon, image, blink }: OrderIconProps) {
  if (image !== "") return <PackIcon icon={image} rect="" size={SIDE} />;
  const at = ORDERS.indexOf(icon);
  if (at < 0) return null;
  const { width, height } = CELL;
  return (
    <Sprite
      of={SHEET}
      rect={[at * width, blink ? height : 0, width, height]}
      scale={SIDE / width}
    />
  );
}
