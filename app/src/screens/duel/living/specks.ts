import type { Who } from "../duel";
import { placeOf } from "../motion/places";
import type { Happening } from "./events";
import { smooth, TURN } from "./maths";
import { dressOf, DP, Piece } from "./piece";
import type { Air, ByEvent, EventKind, Row, Scene, Sided } from "./scene";

export const SPECKS = 72;
const RING_EDGE = 140;
const PILE_EDGE = 88;
const FINGER_EDGE = 10;
const AREA = { width: 1280, height: 720 };
const DICE = { times: 48271, sides: 2147483647 };
const WHITE = "ffffff";

/** Where and how a speck goes. */
interface Way {
  x: number;
  y: number;
  /** How far from there it leaves. */
  edge: number;
  way: number;
  reach: number;
  wind: number;
}

interface Speck extends Way {
  air: Air;
  at: number;
  row: Row;
  colour: string;
  life: number;
  size: number;
  spreads: number;
  turn: number;
}

interface Flying {
  speck: Speck;
  slot: Slot;
  begins: number;
}

interface Slot {
  element: HTMLElement;
  row?: Row;
  piece?: Piece;
}

const forEvent = (value: ByEvent | undefined, kind: EventKind, otherwise: number): number =>
  typeof value === "object" ? (value[kind] ?? value.other ?? otherwise) : (value ?? otherwise);

function edgeOf(kind: EventKind): number {
  if (kind === "draw" || kind === "shuffle") return PILE_EDGE;
  return kind === "touch" ? FINGER_EDGE : RING_EDGE;
}

/** The small things in the air of a living table: flames, dust, leaves, puffs of mist. */
export class Specks {
  readonly #scene: Scene;
  readonly #sources: readonly string[];
  readonly #rows: ReadonlyMap<string, Row>;
  readonly #free: Slot[];
  readonly #due = new Map<Air, number>();
  #waiting: Speck[] = [];
  #flying: Flying[] = [];
  #dice = 1;

  constructor(scene: Scene, sources: readonly string[], elements: readonly HTMLElement[]) {
    this.#scene = scene;
    this.#sources = sources;
    this.#rows = new Map(scene.specks.map((row) => [row.name, row]));
    this.#free = elements.map((element) => ({ element }));
  }

  answer({ kind, who, at, x, y }: Happening): void {
    const from = kind === "hit" ? placeOf(who, "field") : { x, y };
    for (const air of this.#scene.airs) {
      const count = forEvent(air.count, kind, 0);
      for (let one = 0; one < count; one += 1) {
        const late = air.apart ? one * air.apart : this.#random(0, forEvent(air.late, kind, 0.12));
        this.#add(air, who, at + late, {
          x: from.x,
          y: from.y,
          edge: edgeOf(kind),
          way: (TURN * (one + 1 + this.#random(-0.3, 0.3))) / count,
          reach: air.speed ? 0 : forEvent(air.reach, kind, 28) * this.#random(0.75, 1.25),
          wind: forEvent(air.wind, kind, 0),
        });
      }
    }
  }

  /** They move every second time, but for the waves, which run. */
  tick(now: number, turn: number, gone: number): void {
    this.#idle(now);
    this.#waiting = this.#waiting.filter((speck) => speck.at > now || !this.#launch(speck, now));
    this.#flying = this.#flying.filter(({ speck, slot, begins }, place) => {
      const age = now - begins;
      if (age >= speck.life) {
        slot.piece?.put({ opacity: 0 });
        this.#free.push(slot);
        return false;
      }
      if (speck.air.speed || (place + turn) % 2 < gone) draw(slot.piece!, speck, age);
      return true;
    });
  }

  /** The same table always answers the same way: a picture of it can be compared with another. */
  #random(low: number, high: number): number {
    this.#dice = (this.#dice * DICE.times) % DICE.sides;
    return low + ((high - low) * this.#dice) / DICE.sides;
  }

  #oneOf<Value>(list: readonly Value[]): Value {
    return list[Math.min(list.length - 1, Math.floor(this.#random(0, list.length)))]!;
  }

  #forSide(value: Sided, who: Who): string {
    if (typeof value === "string") return value;
    return "you" in value ? value[who] : this.#oneOf(value);
  }

  /** A wave starts as wide as what it leaves and runs outwards. */
  #add(air: Air, who: Who, at: number, goes: Way): void {
    const row = this.#rows.get(this.#forSide(air.picture, who))!;
    const colour = air.colour ? this.#forSide(air.colour, who).slice(1) : WHITE;
    const life = this.#random(...air.life);
    const width = row.width * DP;
    const [least, most] = air.size ?? [0, 0];
    const size = (air.speed ? 2 * goes.edge : this.#random(least, most)) / width;
    const spreads = air.speed ? (2 * air.speed) / width : (size * (air.grow ?? 0)) / life;
    const edge = air.speed ? 0 : goes.edge;
    const turn = this.#random(0, 360);
    this.#waiting.push({
      ...goes,
      air,
      at,
      row,
      colour,
      life,
      size,
      spreads,
      edge,
      turn,
    });
  }

  /** What the table gives off by itself: one every so many seconds, at one of its points or anywhere. */
  #idle(now: number): void {
    for (const air of this.#scene.airs) {
      const { idle } = air;
      if (!idle) continue;
      let due = this.#due.get(air) ?? 0;
      for (; due <= now; due = (due || now) + idle.every) this.#leave(air, idle, now);
      this.#due.set(air, due);
    }
  }

  #leave(air: Air, { at, wide, reach = 0 }: NonNullable<Air["idle"]>, now: number): void {
    let [x, y] = [this.#random(0, AREA.width), this.#random(0, AREA.height)];
    if (at) {
      const [left, top] = this.#oneOf(at);
      x = left + this.#random(-wide, wide);
      y = top + this.#random(-wide, wide) / 2;
    }
    const who = x < AREA.width / 2 ? "you" : "rival";
    this.#add(air, who, now, {
      x,
      y,
      edge: 0,
      way: this.#random(0, TURN),
      reach,
      wind: 0,
    });
  }

  /** With no place left it does not fly. */
  #launch(speck: Speck, now: number): true {
    const slot = this.#free.shift();
    if (!slot) return true;
    const { row, colour } = speck;
    if (slot.row !== row) {
      slot.row = row;
      slot.piece = new Piece(slot.element, { ...row, left: 0, top: 0 }, undefined, 0);
      slot.element.setAttribute("src", this.#sources[row.sheet - 1]!);
      Object.assign(slot.element.style, dressOf(this.#scene, row));
    }
    slot.element.setAttribute("class", `living-piece tint-${colour}`);
    this.#flying.push({ speck, slot, begins: now });
    return true;
  }
}

function draw(piece: Piece, speck: Speck, age: number): void {
  const { air, edge, reach, turn, life } = speck;
  const way = speck.way + speck.wind * age;
  const far = edge + reach * (1 - Math.exp(-(air.hurry ?? 2.4) * age));
  const sways = (air.sway ?? 0) * Math.sin(age * 3 + turn);
  const size = speck.size + speck.spreads * age;
  piece.put({
    x: speck.x + Math.cos(way) * far + sways + (air.drift ?? 0) * age - piece.x,
    y:
      speck.y +
      Math.sin(way) * far -
      (air.rise ?? 0) * age +
      ((air.fall ?? 0) * age * age) / 2 -
      piece.y,
    angle: air.upright ? 0 : turn + (air.roll ?? 0) * age,
    wide: size,
    high: size,
    opacity: Math.min(1, age * 7) * smooth(life, life * 0.45, age) * (air.strength ?? 1),
  });
}
