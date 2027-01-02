/** A file of tools/preview/models.py. Its lists of numbers are bytes in base64. */
export interface ModelFile {
  parts: readonly {
    points: string;
    cuts: string;
    bones: string;
    corners: string;
    picture: string;
  }[];
  nodes: readonly Node[];
  roots: readonly number[];
  /** The node of each bone. */
  bones: readonly number[];
  rest: string;
  moves: readonly { node: number; path: Path; times: string; values: string }[];
  length: number;
}

interface Node {
  children: readonly number[];
  translation: readonly number[];
  rotation: readonly number[];
}
type Path = "translation" | "rotation";

export interface Part {
  points: Float32Array;
  /** Where each point is in the picture. */
  cuts: Float32Array;
  /** The bone that each point follows. */
  bones: Uint8Array;
  corners: Uint16Array;
  picture: HTMLImageElement;
}

export interface Model {
  parts: readonly Part[];
  nodes: readonly Node[];
  roots: readonly number[];
  bones: readonly number[];
  /** A matrix for each bone: from the model at rest to the bone. */
  rest: Float32Array;
  moves: readonly { node: number; path: Path; times: Float32Array; values: Float32Array }[];
  /** Of the clip, in seconds. */
  length: number;
}

const bytesOf = (text: string): ArrayBuffer =>
  Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0)).buffer;
const floats = (text: string) => new Float32Array(bytesOf(text));

async function pictureOf(src: string): Promise<HTMLImageElement> {
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  return picture;
}

export async function loadModel(url: string): Promise<Model> {
  const file = (await (await fetch(url)).json()) as ModelFile;
  const parts = await Promise.all(
    file.parts.map(async ({ points, cuts, bones, corners, picture }) => ({
      points: floats(points),
      cuts: floats(cuts),
      bones: new Uint8Array(bytesOf(bones)),
      corners: new Uint16Array(bytesOf(corners)),
      picture: await pictureOf(picture),
    })),
  );
  const moves = file.moves.map(({ times, values, ...move }) => ({
    ...move,
    times: floats(times),
    values: floats(values),
  }));
  return { ...file, parts, moves, rest: floats(file.rest) };
}
