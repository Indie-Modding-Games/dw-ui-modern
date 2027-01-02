import { type Control, useControls } from "../contract/game";
import { useTexts } from "../contract/text";
import "../styles/page-keys.css";
import { isShortened } from "./FlatKey";
import { capOf } from "./key-art";
import { KeyFace } from "./KeyFace";
import { usePicture } from "./Sprite";
import { textWidth } from "./text-width";

export interface PageHint {
  /** The actions of its keys. */
  keys: readonly string[];
  /** The key of its text. */
  text: string;
  /** What follows the text, as a page's number. */
  after?: string;
}

/** The measures of a key and of what is round it, in letters. */
const KEY = { least: 1.25, sides: 0.5, after: 0.12 };
/** The two borders of a key, in px: they keep their width as the letters get smaller. */
const BORDERS = 5.6;
const SAYS = 0.3;
const AFTER_HINT = 0.6;

function KeyCap({ of: control }: { of: Control }) {
  const shortened = isShortened(control);
  const { text, sign } = capOf(control);
  const picture = usePicture(shortened ? sign : "");
  return (
    <span className="page-key">
      {shortened ? (
        <>
          {text || (!picture && control.label)}
          {picture && <img className="cap-sign" src={picture.src} />}
        </>
      ) : (
        <KeyFace of={control} />
      )}
    </span>
  );
}

function keyWidth(control: Control): number {
  const { text, sign } = isShortened(control) ? capOf(control) : { text: control.label, sign: "" };
  return Math.max(KEY.least, textWidth(text) + (sign ? 1 : 0) + KEY.sides) + KEY.after;
}

/** The keys of a hint; a stick or a cross that has all of its ways is told once. */
const onceEach = (controls: readonly Control[]): Control[] =>
  controls.filter(
    (control, at) => at === 0 || control.label !== controls[0]?.label || control.label === "",
  );

interface PageKeysProps {
  hints: readonly PageHint[];
  /** The width they may take, and the size of their letters at most. */
  room: number;
  size: number;
}

/** The keys of a page in one line, smaller when they would leave their room. */
export function PageKeys({ hints, room, size }: PageKeysProps) {
  const actions = hints.flatMap(({ keys }) => keys);
  const controls = useControls(actions);
  const texts = useTexts(hints.map(({ text }) => text));
  if (controls.length < actions.length) return null;
  let from = 0;
  const shown = hints.map(({ keys, after = "" }, at) => {
    const own = onceEach(controls.slice(from, from + keys.length));
    from += keys.length;
    return { own, text: `${texts[at] ?? ""}${after}` };
  });
  const letters = shown.reduce(
    (sum, { own, text }) =>
      sum + own.reduce((all, key) => all + keyWidth(key), 0) + SAYS + textWidth(text) + AFTER_HINT,
    -AFTER_HINT,
  );
  const borders = shown.reduce((sum, { own }) => sum + own.length * BORDERS, 0);
  return (
    <div className="page-keys" style={{ fontSize: Math.min(size, (room - borders) / letters) }}>
      {shown.map(({ own, text }, at) => (
        <div key={at} className={`page-hint ${at === shown.length - 1 ? "last" : ""}`}>
          {own.map((control, key) => (
            <KeyCap key={key} of={control} />
          ))}
          <span className="page-says">{text}</span>
        </div>
      ))}
    </div>
  );
}
