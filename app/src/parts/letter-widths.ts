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

const GREEK = 0x391;
const CYRILLIC = 0x400;
/** Noto Sans Bold, which draws the letters that Saira lacks: the Greek ones and the Cyrillic ones. */
// prettier-ignore
const GREEK_WIDTHS: readonly number[] = [
  690, 672, 561, 658, 560, 579, 765, 796, 389, 664, 650, 943, 813, 571, 796, 745, 628, 600, 593, 579, 624, 860, 667,
  876, 786, 389, 624, 647, 555, 657, 407, 645, 647, 660, 568, 619, 555, 498, 657, 618, 407, 620, 615, 660, 595, 498,
  619, 739, 618, 498, 653, 538, 645, 792, 592, 837, 863,
];
// prettier-ignore
const CYRILLIC_WIDTHS: readonly number[] = [
  560, 560, 805, 561, 677, 551, 389, 389, 331, 999, 1002, 805, 672, 823, 663, 745, 690, 638, 672, 561, 764, 560, 943,
  648, 823, 823, 672, 745, 943, 765, 796, 745, 628, 637, 579, 663, 860, 667, 781, 728, 1078, 1114, 727, 906, 638, 663,
  1070, 665, 604, 622, 629, 478, 664, 591, 873, 555, 720, 720, 619, 645, 844, 662, 619, 652, 633, 514, 553, 569, 814,
  578, 688, 656, 969, 985, 710, 850, 614, 512, 877, 593, 591, 591, 657, 478, 524, 497, 305, 305, 305, 888, 888, 657,
  619, 720, 569, 672,
];

/** For a letter that no table has. */
const OTHER = 0.6;
const ACCENTS = /[\u0300-\u036f]/g;

export function advanceOf(letter: string, advance: Advance): number {
  if (typeof advance === "number") return advance;
  const code = letter.normalize("NFD").replace(ACCENTS, "").codePointAt(0) ?? 0;
  const thousandths =
    advance[code - FIRST] ?? GREEK_WIDTHS[code - GREEK] ?? CYRILLIC_WIDTHS[code - CYRILLIC];
  return thousandths === undefined ? OTHER : thousandths / 1000;
}
