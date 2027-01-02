import type { Model } from "./model";
import { poseAt } from "./pose";

export const SIZE = { width: 500, height: 524 };
/** How much of the picture the model takes, across and down. */
const FILLS = { across: 0.94, down: 0.9 };
/** Flattened, for nothing to be cut at the front or the back. */
const DEPTH = 0.3;

const POINTS = `
  attribute vec3 point;
  attribute vec2 cut;
  uniform mat4 view;
  varying vec2 at;
  void main() {
    at = cut;
    gl_Position = view * vec4(point, 1.0);
  }`;
const PIXELS = `
  precision mediump float;
  uniform sampler2D picture;
  varying vec2 at;
  void main() {
    vec4 colour = texture2D(picture, at);
    if (colour.a < 0.1) discard;
    gl_FragColor = vec4(colour.rgb, 1.0);
  }`;

/** What of a model is already in the graphics card, and how it fits the picture. */
interface Loaded {
  model: Model;
  parts: readonly {
    cuts: WebGLBuffer;
    corners: WebGLBuffer;
    picture: WebGLTexture;
    count: number;
  }[];
  /** The middle of its feet, which stand on the foot of the picture. */
  base: readonly number[];
  across: number;
  down: number;
}

/** How a model at rest fits the picture, whatever way it turns. */
function fitOf(model: Model): Pick<Loaded, "base" | "across" | "down"> {
  const least = [Infinity, Infinity, Infinity];
  const most = [-Infinity, -Infinity, -Infinity];
  const points = poseAt(model, 0);
  const each = (visit: (point: Float32Array) => void) => {
    for (const part of points) {
      for (let at = 0; at < part.length; at += 3) visit(part.subarray(at, at + 3));
    }
  };
  each((point) =>
    point.forEach((value, axis) => {
      least[axis] = Math.min(least[axis]!, value);
      most[axis] = Math.max(most[axis]!, value);
    }),
  );
  const base = least.map((value, axis) => (axis === 1 ? value : (value + most[axis]!) / 2));
  let reach = 1;
  each(([x = 0, , z = 0]) => {
    reach = Math.max(reach, Math.hypot(x - base[0]!, z - base[2]!));
  });
  const shape = SIZE.width / SIZE.height;
  const scale = Math.min(
    (FILLS.across * shape) / reach,
    (FILLS.down * 2) / Math.max(1, most[1]! - least[1]!),
  );
  return { base, across: scale / shape, down: scale };
}

/** Draws models with the pixels of their own pictures, as the game does. */
export class Painter {
  readonly canvas = document.createElement("canvas");
  readonly #gl: WebGLRenderingContext;
  readonly #program: WebGLProgram;
  readonly #points: WebGLBuffer;
  readonly #loaded = new Map<Model, Loaded>();

  constructor() {
    Object.assign(this.canvas, SIZE);
    const gl = this.canvas.getContext("webgl", { premultipliedAlpha: false });
    if (!gl) throw new Error("This browser draws no models");
    this.#gl = gl;
    this.#program = gl.createProgram();
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, POINTS],
      [gl.FRAGMENT_SHADER, PIXELS],
    ] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(this.#program, shader);
    }
    gl.linkProgram(this.#program);
    gl.useProgram(this.#program);
    gl.enable(gl.DEPTH_TEST);
    this.#points = gl.createBuffer();
  }

  /** Draws a model at a moment of its clip, turned by an angle. */
  draw(model: Model, time: number, turn: number): void {
    const gl = this.#gl;
    const loaded = this.#load(model);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.#program, "view"), false, viewOf(loaded, turn));
    poseAt(model, time).forEach((points, at) => {
      const { cuts, corners, picture, count } = loaded.parts[at]!;
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.#points);
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.DYNAMIC_DRAW);
      this.#give("point", 3);
      gl.bindBuffer(gl.ARRAY_BUFFER, cuts);
      this.#give("cut", 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, corners);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    });
  }

  #give(name: string, width: number): void {
    const place = this.#gl.getAttribLocation(this.#program, name);
    this.#gl.enableVertexAttribArray(place);
    this.#gl.vertexAttribPointer(place, width, this.#gl.FLOAT, false, 0, 0);
  }

  #load(model: Model): Loaded {
    const known = this.#loaded.get(model);
    if (known) return known;
    const gl = this.#gl;
    const kept = (kind: GLenum, data: Float32Array | Uint16Array) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(kind, buffer);
      gl.bufferData(kind, data, gl.STATIC_DRAW);
      return buffer;
    };
    const parts = model.parts.map(({ cuts, corners, picture }) => ({
      cuts: kept(gl.ARRAY_BUFFER, cuts),
      corners: kept(gl.ELEMENT_ARRAY_BUFFER, corners),
      picture: this.#picture(picture),
      count: corners.length,
    }));
    const loaded = { model, parts, ...fitOf(model) };
    this.#loaded.set(model, loaded);
    return loaded;
  }

  #picture(picture: HTMLImageElement): WebGLTexture {
    const gl = this.#gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    for (const size of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
      gl.texParameteri(gl.TEXTURE_2D, size, gl.NEAREST);
    }
    for (const way of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
      gl.texParameteri(gl.TEXTURE_2D, way, gl.CLAMP_TO_EDGE);
    }
    return texture;
  }
}

/** Seen from the front, on its feet and turned about them. */
function viewOf({ base, across, down }: Loaded, turn: number): Float32Array {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const [x = 0, y = 0, z = 0] = base;
  const depth = down * DEPTH;
  return new Float32Array(
    [
      [across * cos, 0, depth * sin, 0],
      [0, down, 0, 0],
      [across * sin, 0, -depth * cos, 0],
      [-across * (cos * x + sin * z), -down * y - FILLS.down, -depth * (sin * x - cos * z), 1],
    ].flat(),
  );
}
