import { advanceOf, type Face, type Letters, PIXEL } from "./letter-widths";

export type { Face } from "./letter-widths";

/** Those of the skin that is on. */
let letters: Letters = PIXEL;

/** The skin that goes on says how wide its fonts write, before anything is drawn with them. */
export function writeWith(those: Letters): void {
  letters = those;
}

/** Where the letters begin that come from the game's own fonts, as wide as tall. */
const WIDE_FROM = 0x1100;
const isWide = (letter: string): boolean => {
  const code = letter.codePointAt(0) ?? 0;
  return code >= WIDE_FROM && !(code >= 0x1e00 && code < 0x2e80);
};

/** How wide a text is, in sizes of its letters. */
export function textWidth(text: string, face: Face = "body"): number {
  const advance = letters[face];
  return [...text].reduce(
    (width, letter) => width + (isWide(letter) ? 1 : advanceOf(letter, advance)),
    0,
  );
}
