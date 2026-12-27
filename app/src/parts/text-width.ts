/** The two fonts of the skins, each as wide for every letter, in sizes of its letters. */
const ADVANCE = { body: 9 / 15, small: 7 / 13 } as const;
/** Where the letters begin that come from the game's own fonts, as wide as tall. */
const WIDE_FROM = 0x1100;
const isWide = (letter: string): boolean => {
  const code = letter.codePointAt(0) ?? 0;
  return code >= WIDE_FROM && !(code >= 0x1e00 && code < 0x2e80);
};

export type Face = keyof typeof ADVANCE;

/** How wide a text is, in sizes of its letters. */
export function textWidth(text: string, face: Face = "body"): number {
  return [...text].reduce((width, letter) => width + (isWide(letter) ? 1 : ADVANCE[face]), 0);
}
