import { type Control, useControl } from "../contract/game";
import { KeyFace } from "./KeyFace";
import { arrowOf, signOf, smallOf } from "./key-art";
import { usePicture } from "./Sprite";

const LETTERS = 2;
/** How big a point of the pixel art is in a hint. */
const HINT_DOT = 3;

/** Whether the key is drawn, as its name is too long for a small place. */
export const isDrawn = ({ label }: Control): boolean => [...label].length > LETTERS;

const isWhole = (control: Control): boolean => isDrawn(control) && arrowOf(control) === "";

/** Whether a hint draws the key of `action` as a whole cap of pixel art. */
export const useDrawnWhole = (action: string): boolean => isWhole(useControl(action));

function SmallArt({ of: control, dot }: { of: Control; dot: number }) {
  const picture = usePicture(smallOf(control));
  if (!picture) return <>{control.label}</>;
  const size = { width: picture.width * dot, height: picture.height * dot };
  return <img className="key-small" src={picture.src} style={size} />;
}

function WayArt({ of: control, size }: { of: Control; size: number }) {
  const picture = usePicture(arrowOf(control));
  if (!picture) return <>{control.label}</>;
  return <img src={picture.src} style={{ width: size, height: size }} />;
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
  if (arrowOf(control) !== "") return <WayArt of={control} size={arrow} />;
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

/** The whole button of `action` as pixel art, `height` letters tall. */
export function ButtonArt({ action, height }: { action: string; height: number }) {
  const control = useControl(action);
  const picture = usePicture(smallOf(control));
  if (!picture) return <span className="key">{control.label}</span>;
  const size = { width: `${(height * picture.width) / picture.height}em`, height: `${height}em` };
  return <img className="key-small key-button" src={picture.src} style={size} />;
}
