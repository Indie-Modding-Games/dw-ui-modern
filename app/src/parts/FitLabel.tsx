import "../styles/fit-label.css";
import { type PerSkin, useSkin } from "../skins/use-skin";
import { FitText } from "./FitText";
import { type Face, textWidth } from "./text-width";

export interface Letters {
  face: Face;
  /** In dp. */
  size: number;
}

/** What the rows of a long list are written with; a text too wide for the first takes the next one. */
const LETTERS: PerSkin<readonly Letters[]> = {
  pixel: [{ face: "small", size: 26 }],
  astra: [
    { face: "body", size: 30 },
    { face: "small", size: 26 },
  ],
};

export const useLetters = (): readonly Letters[] => useSkin(LETTERS);

export const lettersFor = (text: string, room: number, of: readonly Letters[]): Letters =>
  of.find(({ face, size }) => textWidth(text, face) * size <= room) ?? of.at(-1)!;

/** A text of one line in the letters of its skin that fit the room, and drawn narrower when none does. */
export function FitLabel({ text, room }: { text: string; room: number }) {
  const { face, size } = lettersFor(text, room, useLetters());
  return (
    <div className={`letters-${face}`}>
      <FitText text={text} room={room} size={size} face={face} />
    </div>
  );
}
