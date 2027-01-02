import type { Model } from "./model";

/** Four columns of four, as WebGL has them. */
type Matrix = Float32Array;
const SIDE = 4;

function times(a: Matrix, b: Matrix): Matrix {
  const made = new Float32Array(SIDE * SIDE);
  for (let column = 0; column < SIDE; column += 1) {
    for (let row = 0; row < SIDE; row += 1) {
      let sum = 0;
      for (let at = 0; at < SIDE; at += 1) sum += a[at * SIDE + row]! * b[column * SIDE + at]!;
      made[column * SIDE + row] = sum;
    }
  }
  return made;
}

/** Turns by a quaternion and then moves. */
function placed(translation: readonly number[], rotation: readonly number[]): Matrix {
  const [x = 0, y = 0, z = 0, w = 1] = rotation;
  const [left = 0, up = 0, near = 0] = translation;
  return new Float32Array(
    [
      [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0],
      [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0],
      [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0],
      [left, up, near, 1],
    ].flat(),
  );
}

/** The value of a move at a moment, between the two that the clip has around it. */
function valueAt({ path, times: marks, values }: Model["moves"][number], time: number): number[] {
  const width = path === "rotation" ? 4 : 3;
  const last = marks.length - 1;
  const after = marks.findIndex((mark) => mark > time);
  const before = after < 0 ? last : Math.max(0, after - 1);
  const next = Math.min(before + 1, last);
  const span = marks[next]! - marks[before]!;
  const part = span > 0 ? Math.max(0, (time - marks[before]!) / span) : 0;
  const start = [...values.subarray(before * width, (before + 1) * width)];
  const end = values.subarray(next * width, (next + 1) * width);
  // Two quaternions can say the same turn with opposite signs.
  const along = start.reduce((sum, value, at) => sum + value * end[at]!, 0);
  const sign = path === "rotation" && along < 0 ? -1 : 1;
  const mixed = start.map((value, at) => value + (end[at]! * sign - value) * part);
  if (path !== "rotation") return mixed;
  const size = Math.hypot(...mixed) || 1;
  return mixed.map((value) => value / size);
}

/** The points of each part of a model at a moment of its clip. */
export function poseAt(model: Model, time: number): readonly Float32Array[] {
  const nodes = model.nodes.map(({ translation, rotation }) => ({ translation, rotation }));
  for (const move of model.moves) nodes[move.node]![move.path] = valueAt(move, time);

  const stands = new Map<number, Matrix>();
  const stand = (at: number, parent?: Matrix) => {
    const own = placed(nodes[at]!.translation, nodes[at]!.rotation);
    const here = parent ? times(parent, own) : own;
    stands.set(at, here);
    for (const child of model.nodes[at]!.children) stand(child, here);
  };
  for (const root of model.roots) stand(root);

  const size = SIDE * SIDE;
  const bones = model.bones.map((node, at) =>
    times(stands.get(node)!, model.rest.subarray(at * size, (at + 1) * size)),
  );
  return model.parts.map(({ points, bones: follows }) => {
    const moved = new Float32Array(points.length);
    follows.forEach((bone, at) => {
      const matrix = bones[bone]!;
      const [x, y, z] = [points[at * 3]!, points[at * 3 + 1]!, points[at * 3 + 2]!];
      for (let axis = 0; axis < 3; axis += 1) {
        moved[at * 3 + axis] =
          matrix[axis]! * x + matrix[4 + axis]! * y + matrix[8 + axis]! * z + matrix[12 + axis]!;
      }
    });
    return moved;
  });
}
