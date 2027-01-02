export interface Point {
  x: number;
  y: number;
}

/** A straight piece of a curve: where its middle line starts, how long it is and how it turns. */
export interface Piece {
  x: number;
  y: number;
  length: number;
  turn: number;
}

const PIECES = 14;
const DEGREES = 180 / Math.PI;

/** Along a cubic curve that leaves and arrives flat: an S from one side to the other. */
function onCurve(from: Point, to: Point, part: number): Point {
  const rest = 1 - part;
  const middle = (from.x + to.x) / 2;
  const ends = { start: rest ** 3, end: part ** 3 };
  const bends = { start: 3 * rest ** 2 * part, end: 3 * rest * part ** 2 };
  return {
    x: ends.start * from.x + (bends.start + bends.end) * middle + ends.end * to.x,
    y: (ends.start + bends.start) * from.y + (ends.end + bends.end) * to.y,
  };
}

/** A curve as straight pieces, for Orion has no drawing of its own but boxes. */
export function piecesOf(from: Point, to: Point): readonly Piece[] {
  const count = from.y === to.y ? 1 : PIECES;
  return Array.from({ length: count }, (_, at) => {
    const start = onCurve(from, to, at / count);
    const end = onCurve(from, to, (at + 1) / count);
    const [across, down] = [end.x - start.x, end.y - start.y];
    return {
      ...start,
      length: Math.hypot(across, down),
      turn: Math.atan2(down, across) * DEGREES,
    };
  });
}
