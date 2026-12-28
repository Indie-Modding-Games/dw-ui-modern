/** What a tag needs: the middle of its bottom edge and the letters of its longest line. */
export interface Tag {
  x: number;
  y: number;
  letters: number;
  lines: number;
}

const GAP = 4;
const LETTER_WIDTH = 13;
const SIDES = 30;
const NAME_HEIGHT = 38;
const LINE_HEIGHT = 30;

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const over = (one: Box, other: Box) =>
  one.left < other.right &&
  other.left < one.right &&
  one.top < other.bottom &&
  other.top < one.bottom;

function boxOf({ x, letters, lines }: Tag, bottom: number): Box {
  const half = (letters * LETTER_WIDTH + SIDES) / 2;
  const height = NAME_HEIGHT + lines * LINE_HEIGHT;
  return { left: x - half, right: x + half, top: bottom - height, bottom };
}

/** Where the bottom of each tag goes: the lowest stays, and the others stand over it. */
export function stacked(tags: readonly Tag[]): number[] {
  const bottoms = tags.map(({ y }) => y);
  const placed: Box[] = [];
  const lowestFirst = tags.map((_, at) => at).sort((one, other) => tags[other]!.y - tags[one]!.y);
  for (const at of lowestFirst) {
    const tag = tags[at]!;
    let box = boxOf(tag, tag.y);
    let met = placed.find((other) => over(box, other));
    while (met) {
      box = boxOf(tag, met.top - GAP);
      met = placed.find((other) => over(box, other));
    }
    placed.push(box);
    bottoms[at] = box.bottom;
  }
  return bottoms;
}
