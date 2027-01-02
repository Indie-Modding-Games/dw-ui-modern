import { useStep } from "../../../../../../contract/game";
import { useCursor } from "../../../../../../parts/use-cursor";
import type { Search } from "./use-search";

const ROWS = 2;
const ROOM = 920;
const WIDEST = 58;

/** A key of the pad; the last ones are not letters. */
interface PadKey {
  sign: string;
  off: boolean;
  press: () => void;
}

/** What writes a name without a keyboard: a stick, a finger or the mouse. */
export function LetterPad({ search }: { search: Search }) {
  const { alphabet, followers, query, hits, write, turn, close } = search;
  const keys: PadKey[] = [
    ...alphabet.map((letter) => ({
      sign: letter,
      off: !followers.has(letter),
      press: () => write(query + letter),
    })),
    { sign: "←", off: query === "", press: () => write([...query].slice(0, -1).join("")) },
    { sign: "‹", off: hits.length < 2, press: () => turn(-1) },
    { sign: "›", off: hits.length < 2, press: () => turn(1) },
    { sign: "OK", off: false, press: close },
  ];
  const columns = Math.ceil(keys.length / ROWS);
  const cursor = useCursor(keys.length, ROWS, columns);
  const press = (at: number) => {
    const key = keys[at];
    if (key && !key.off) key.press();
  };

  useStep((step) => {
    if (step === "cancel") close();
    else if (step === "confirm") press(cursor.at);
    else cursor.move(step);
  });

  const width = Math.min(WIDEST, Math.floor(ROOM / columns));
  return (
    <div className="astra-pad">
      <div className="astra-pad-keys" style={{ width: width * columns }}>
        {keys.map(({ sign, off }, at) => (
          <button
            key={sign}
            className={`astra-pad-key ${off ? "off" : ""} ${at === cursor.at ? "at" : ""}`}
            style={{ width }}
            tabIndex={-1}
            onClick={() => {
              cursor.pick(at);
              press(at);
            }}
          >
            {sign}
          </button>
        ))}
      </div>
    </div>
  );
}
