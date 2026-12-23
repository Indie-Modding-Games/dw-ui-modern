import { BOLD_WIDTHS, type LetterWidths, PLAIN_WIDTHS } from "./letter-widths";

const THOUSAND = 1000;
/** Of the letters of the other fonts, which are as wide as tall. */
const FULL = 1;

function letterWidth(letter: string, letters: LetterWidths): number {
  const code = letter.codePointAt(0) ?? 0;
  for (const [first, widths] of letters) {
    const width = widths[code - first];
    if (width !== undefined) return width / THOUSAND;
  }
  return FULL;
}

/** How wide a text is, in sizes of its letters. */
export function textWidth(text: string, letters: LetterWidths = PLAIN_WIDTHS): number {
  return [...text].reduce((width, letter) => width + letterWidth(letter, letters), 0);
}

export const boldWidth = (text: string): number => textWidth(text, BOLD_WIDTHS);
