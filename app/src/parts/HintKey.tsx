import { type Control, useControl } from "../contract/game";
import "../styles/key-face.css";
import { FlatKey, isShortened } from "./FlatKey";
import { isDrawn, SmallArt } from "./SmallKey";

/** How big a point of the pixel art is in a hint. */
const HINT_DOT = 3;

const isWhole = (control: Control): boolean => isDrawn(control) && !isShortened(control);

/** Whether a hint draws the key of `action` as a whole cap of pixel art: one of a keyboard with a long name. */
export const useDrawnWhole = (action: string): boolean => isWhole(useControl(action));

export function HintKey({ action }: { action: string }) {
  const control = useControl(action);
  if (!isWhole(control)) return <FlatKey action={action} />;
  return (
    <span className="key-whole">
      <SmallArt of={control} dot={HINT_DOT} />
    </span>
  );
}
