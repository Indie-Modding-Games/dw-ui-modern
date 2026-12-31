/** What each letter advances, in sizes of the letters: the same for all, or that of each one. */
export type Advance = number | readonly number[];

/** The two fonts of a skin. */
export type Face = "body" | "small";
export type Letters = Readonly<Record<Face, Advance>>;

/** The pixel fonts, 9 x 15 and 7 x 13. A package's own fonts are as wide as these. */
export const PIXEL: Letters = { body: 9 / 15, small: 7 / 13 };

const FIRST = 32;
/** Saira Semi Condensed Medium, in thousandths, from the space on. */
// prettier-ignore
const SAIRA_WIDTHS: readonly number[] = [
  218, 251, 356, 652, 479, 752, 638, 206, 291, 291, 426, 512, 229, 338, 229, 340, 578, 334, 528, 518, 560, 534, 573, 489,
  590, 573, 229, 229, 513, 512, 513, 439, 814, 593, 588, 489, 595, 522, 490, 581, 630, 263, 319, 582, 462, 789, 630, 617,
  562, 617, 589, 537, 500, 611, 567, 849, 584, 530, 522, 308, 340, 308, 428, 348, 203, 498, 520, 407, 520, 495, 340, 519,
  526, 235, 235, 482, 235, 783, 526, 509, 520, 520, 338, 440, 330, 526, 474, 725, 485, 526, 449, 306, 257, 306, 470,
];
export const SAIRA: Letters = { body: SAIRA_WIDTHS, small: SAIRA_WIDTHS };

/** For a letter that the table does not have. */
const OTHER = 0.6;
const ACCENTS = /[\u0300-\u036f]/g;

export function advanceOf(letter: string, advance: Advance): number {
  if (typeof advance === "number") return advance;
  const plain = letter.normalize("NFD").replace(ACCENTS, "");
  const thousandths = advance[(plain.codePointAt(0) ?? 0) - FIRST];
  return thousandths === undefined ? OTHER : thousandths / 1000;
}
