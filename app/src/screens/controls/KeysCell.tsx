import { memo } from "react";
import { type Control, useControls } from "../../contract/game";
import { isFace } from "../../parts/key-art";
import { KeyFace } from "../../parts/KeyFace";
import { textWidth } from "../../parts/text-width";

const MOST = 4;
/** Keys are drawn down to this part of their width; past it the last ones become a count. */
const NARROWEST = 0.8;
const LETTERS = 14;
/** What a key takes besides its name, and the least it takes. */
const KEY = { around: 18, least: 36, face: 30, gap: 6 };
const COUNT = 26;

function widthOf(control: Control): number {
  if (isFace(control)) return KEY.face + KEY.gap;
  return Math.max(KEY.least, textWidth(control.label) * LETTERS + KEY.around) + KEY.gap;
}

/** How many of the keys fit the room, and how much of their width they keep. */
function fitted(controls: readonly Control[], count: number, room: number) {
  for (let shown = Math.min(count, MOST); shown > 0; shown -= 1) {
    const width = controls.slice(0, shown).reduce((sum, control) => sum + widthOf(control), 0);
    if (shown > 1 && width * NARROWEST > room) continue;
    const all = shown < count ? width + COUNT : width;
    return { shown, squeeze: Math.min(1, room / all) };
  }
  return { shown: 0, squeeze: 1 };
}

interface KeysCellProps {
  /** The keys or buttons as the game names them, apart by spaces. */
  controls: string;
  room: number;
}

/** The keys of an action, the one that its hints show first. */
export const KeysCell = memo(function KeysCell({ controls: list, room }: KeysCellProps) {
  const names = list.split(" ").filter(Boolean);
  const controls = useControls(names.map((name) => `control:${name}`));
  if (controls.length !== names.length) return null;
  const { shown, squeeze } = fitted(controls, names.length, room);
  return (
    <div className="control-keys" style={{ transform: `scale(${squeeze}, 1)` }}>
      {controls.slice(0, shown).map((control, at) => (
        <span key={at} className={`key ${isFace(control) ? "face" : ""} ${at > 0 ? "spare" : ""}`}>
          <KeyFace of={control} />
        </span>
      ))}
      {shown < names.length && <span className="more">{`+${names.length - shown}`}</span>}
    </div>
  );
});
