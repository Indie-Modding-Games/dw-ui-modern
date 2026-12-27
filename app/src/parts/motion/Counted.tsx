import { useHeld } from "./held";
import type { Mover } from "./mover";

/** A number of the screen, or what it shows on its way there. */
export function Counted({ mover, name, value }: { mover: Mover; name: string; value: number }) {
  return <>{useHeld<number>(mover.held, name) ?? value}</>;
}
