import chatarra from "./scenes/chatarra.json?raw";
import cielo from "./scenes/cielo.json?raw";
import ciudad from "./scenes/ciudad.json?raw";
import desierto from "./scenes/desierto.json?raw";
import hielo from "./scenes/hielo.json?raw";
import infinito from "./scenes/infinito.json?raw";
import lava from "./scenes/lava.json?raw";
import oscuro from "./scenes/oscuro.json?raw";
import piramide from "./scenes/piramide.json?raw";
import risco from "./scenes/risco.json?raw";
import selva from "./scenes/selva.json?raw";
import torre from "./scenes/torre.json?raw";
import chatarraSide from "./sides/chatarra.png";
import cieloSide from "./sides/cielo.png";
import ciudadSide from "./sides/ciudad.png";
import desiertoSide from "./sides/desierto.png";
import hieloSide from "./sides/hielo.png";
import infinitoSide from "./sides/infinito.png";
import lavaSide from "./sides/lava.png";
import oscuroSide from "./sides/oscuro.png";
import piramideSide from "./sides/piramide.png";
import riscoSide from "./sides/risco.png";
import selvaSide from "./sides/selva.png";
import torreSide from "./sides/torre.png";
import type { Who } from "../duel";

export type EventKind =
  "draw" | "evolve" | "hit" | "knockout" | "place" | "shuffle" | "touch" | "turn" | "win";

/** What a row may say besides its numbers. */
interface Named {
  scale: number;
  side: Who | "both";
  lamp: number;
  up: boolean;
  angle: number;
  frame: number;
  number: number;
  of: string;
  head: number;
  period: number;
  radius: number;
  way: number;
}

/** A picture of the atlas: its part of a sheet, where it lies on the table's 1920x1080 picture and where it turns. */
export interface Row extends Partial<Named> {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  left: number;
  top: number;
  turnX: number;
  turnY: number;
  sheet: number;
  /** A picture that the game draws live, in place of the atlas. */
  live?: string;
}

export type Move =
  "arc" | "figure" | "flag" | "flame" | "fly" | "follow" | "lamp" | "shade" | "sway" | "veil";

type KindNumber =
  | "beats"
  | "bend"
  | "blink"
  | "breath"
  | "flap"
  | "height"
  | "jump"
  | "kick"
  | "lean"
  | "period"
  | "push"
  | "reach"
  | "seconds"
  | "speed"
  | "spin"
  | "squash"
  | "tip"
  | "turn"
  | "wave"
  | "whirl"
  | "wild"
  | "wild_height"
  | "x"
  | "y";

/** How the pieces of a name move; only the numbers it needs. */
export interface Kind extends Partial<Record<KindNumber, number>> {
  move: Move;
  asleep?: boolean;
  snuffed?: boolean;
  touch?: "blink" | "flare" | "out";
}

/** One for all, one a side, or any of a list. */
export type Sided = string | readonly string[] | Readonly<Record<Who, string>>;
/** The same for every event, or one each. */
export type ByEvent = number | Partial<Readonly<Record<EventKind | "other", number>>>;
type Span = readonly [least: number, most: number];

/** What flies over the table: how much of it leaves at each event, and how it goes. */
export interface Air {
  picture: Sided;
  colour?: Sided;
  count: ByEvent;
  life: Span;
  size?: Span;
  late?: ByEvent;
  reach?: ByEvent;
  wind?: ByEvent;
  apart?: number;
  drift?: number;
  fall?: number;
  grow?: number;
  hurry?: number;
  rise?: number;
  roll?: number;
  speed?: number;
  strength?: number;
  sway?: number;
  upright?: boolean;
  idle?: { every: number; at?: readonly Span[]; wide: number; reach?: number };
}

export interface Scene {
  name: string;
  atlas: string;
  sheets: readonly (readonly [width: number, height: number])[];
  kinds: Readonly<Record<string, Kind>>;
  airs: readonly Air[];
  lamps: readonly (readonly [x: number, y: number])[];
  pieces: readonly Row[];
  specks: readonly Row[];
}

type Written = readonly [string, ...number[], Partial<Named>] | readonly [string, ...number[]];

const SCENES: Readonly<Record<string, string>> = {
  chatarra,
  cielo,
  ciudad,
  desierto,
  hielo,
  infinito,
  lava,
  oscuro,
  piramide,
  risco,
  selva,
  torre,
};
const SIDES: Readonly<Record<string, string>> = {
  chatarra: chatarraSide,
  cielo: cieloSide,
  ciudad: ciudadSide,
  desierto: desiertoSide,
  hielo: hieloSide,
  infinito: infinitoSide,
  lava: lavaSide,
  oscuro: oscuroSide,
  piramide: piramideSide,
  risco: riscoSide,
  selva: selvaSide,
  torre: torreSide,
};
const NUMBERS = 10;

function rowOf(written: Written): Row {
  const [name, x, y, width, height, left, top, turnX, turnY, sheet] = written as readonly [
    string,
    ...number[],
  ];
  const named = written[NUMBERS] as Partial<Named> | undefined;
  return {
    name,
    x,
    y,
    width,
    height,
    left,
    top,
    turnX,
    turnY,
    sheet,
    ...named,
  } as Row;
}

/** The name of the table whose picture is `path`. */
const nameOf = (path: string): string => /([^/.]+)(\.\w+)?$/.exec(path)?.[1] ?? "";

const read = new Map<string, Scene>();

/** The scene of the table whose picture is `path`; null for one that does not move. */
export function sceneOf(path: string): Scene | null {
  const name = nameOf(path);
  const text = SCENES[name];
  if (text === undefined) return null;
  let scene = read.get(name);
  if (!scene) {
    const { pieces, specks, ...others } = JSON.parse(text);
    scene = {
      name,
      ...others,
      pieces: pieces.map(rowOf),
      specks: specks.map(rowOf),
    } as Scene;
    read.set(name, scene);
  }
  return scene;
}

/** The dark, blurred picture beside that table, in a window wider than it. */
export const sideOf = (path: string): string | undefined => SIDES[nameOf(path)];
