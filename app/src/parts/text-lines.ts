import { type Face, textWidth } from "./text-width";

/** The letters of the scripts that break anywhere. */
const UNSPACED = /[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/;
/** The widths come from a table, so a line is taken as full a little before it is. */
const SURE = 0.995;

/** The line a text ends in, from 1, and how much of it is taken, in a box `room` wide; in sizes of its letters. */
export function endOf(
  text: string,
  room: number,
  face: Face = "body",
): { line: number; taken: number } {
  const space = textWidth(" ", face);
  const width = room * SURE;
  let lines = 1;
  let taken = 0;
  for (const word of text.split(" ")) {
    const pieces = UNSPACED.test(word) ? [...word] : [word];
    pieces.forEach((piece, at) => {
      const wide = textWidth(piece, face);
      const before = taken > 0 && at === 0 ? space : 0;
      if (taken > 0 && taken + before + wide > width) {
        lines += 1;
        taken = wide;
      } else {
        taken += before + wide;
      }
    });
  }
  return { line: lines, taken };
}

/** How many lines a text takes in a box `room` wide, in sizes of its letters. */
export const linesOf = (text: string, room: number, face: Face = "body"): number =>
  endOf(text, room, face).line;

interface TextBox {
  width: number;
  height: number;
  /** Of its letters, in dp. */
  size: number;
  /** How tall a line is, in sizes of its letters. */
  line: number;
  face?: Face;
}

const LEAST = 0.6;
const STEP = 0.05;

/** The size of the letters, at most the box's own, that leaves a text of several lines in its box. */
export function sizeFor(text: string, { width, height, size, line, face }: TextBox): number {
  for (let share = 1; share > LEAST; share -= STEP) {
    const letters = size * share;
    if (linesOf(text, width / letters, face) * letters * line <= height) return letters;
  }
  return size * LEAST;
}
