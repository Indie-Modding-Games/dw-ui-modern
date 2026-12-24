import { type Control, useControl } from "../contract/game";
import { ArrowMark } from "./ArrowMark";
import { KeyFace } from "./KeyFace";
import { signOf, smallOf } from "./key-art";
import { usePicture } from "./Sprite";

const LETTERS = 2;
const QUARTER = 90;
const WAYS = ["up", "right", "down", "left"];
/** How big a point of the pixel art is in a hint. */
const HINT_DOT = 3;

/** Quarters of a turn from up, for a key of a direction or a side of the cross; -1 for any other. */
const turnsOf = ({ symbol }: Control): number =>
  WAYS.findIndex((way) => symbol === `@${way}` || symbol === `@dpad_${way}`);

/** Whether the key is drawn, as its name is too long for a small place. */
export const isDrawn = ({ label }: Control): boolean => [...label].length > LETTERS;

const isWhole = (control: Control): boolean => isDrawn(control) && turnsOf(control) < 0;

/** Whether a hint draws the key of `action` as a whole cap of pixel art. */
export const useDrawnWhole = (action: string): boolean => isWhole(useControl(action));

function SmallArt({ of: control, dot }: { of: Control; dot: number }) {
  const picture = usePicture(smallOf(control));
  if (!picture) return <>{control.label}</>;
  const size = { width: picture.width * dot, height: picture.height * dot };
  return <img className="key-small" src={picture.src} style={size} />;
}

interface SmallKeyProps {
  of: Control;
  arrow: number;
  /** How big a point of the pixel art is. */
  dot: number;
}

/** A key in a small place: its name, an arrow, its sign or the whole key as pixel art. */
export function SmallKey({ of: control, arrow, dot }: SmallKeyProps) {
  if (!isDrawn(control)) return <>{control.label}</>;
  if (turnsOf(control) >= 0) {
    return (
      <div style={{ transform: `rotate(${turnsOf(control) * QUARTER}deg)` }}>
        <ArrowMark look="way" size={arrow} />
      </div>
    );
  }
  if (control.face === "shapes" && signOf(control) !== "") return <KeyFace of={control} />;
  return <SmallArt of={control} dot={dot} />;
}

/** A key of a hint with little room; the pixel art has a cap of its own. */
export function HintKey({ action, arrow }: { action: string; arrow: number }) {
  const control = useControl(action);
  return (
    <span className={isWhole(control) ? "key-whole" : "key"}>
      <SmallKey of={control} arrow={arrow} dot={HINT_DOT} />
    </span>
  );
}
