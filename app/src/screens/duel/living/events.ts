import type { Who } from "../duel";
import { placeOf } from "../motion/places";
import type { Piece } from "./piece";
import type { EventKind } from "./scene";

/** What a finger touched, in dp of the table. */
export interface Touched {
  x: number;
  y: number;
  piece?: Piece;
  /** The number of a lamp. */
  lamp?: number;
}

interface Felt {
  late: number;
  strength: number;
  dx: number;
  dy: number;
  pushes: number;
}

export interface Happening extends Touched {
  kind: EventKind;
  who: Who;
  at: number;
  felt: Map<Piece, Felt>;
}

interface Spread {
  from: "deck" | "field" | "finger" | "middle";
  strength: number;
  reach: number;
  /** In dp a second. */
  speed: number;
  pushes?: number;
  /** Whether the other side feels less of it. */
  sided?: boolean;
}

/** What a piece does for each push, `age` seconds after it came from (`dx`, `dy`). */
type Push = (event: Happening, age: number, strength: number, dx: number, dy: number) => void;

const SPREADS: Readonly<Record<EventKind, Spread>> = {
  place: { from: "field", strength: 0.55, reach: 420, speed: 1100 },
  draw: { from: "deck", strength: 0.5, reach: 300, speed: 700 },
  shuffle: { from: "deck", strength: 0.4, reach: 320, speed: 700, pushes: 3 },
  turn: { from: "field", strength: 0.3, reach: 1500, speed: 800 },
  hit: { from: "middle", strength: 1, reach: 1100, speed: 1700, sided: true },
  evolve: {
    from: "field",
    strength: 1.3,
    reach: 1100,
    speed: 900,
    sided: true,
  },
  knockout: { from: "field", strength: 1, reach: 700, speed: 900, sided: true },
  win: { from: "field", strength: 1.3, reach: 1600, speed: 800, sided: true },
  touch: { from: "finger", strength: 1.2, reach: 85, speed: 500 },
};
const MIDDLE = { x: 640, y: 330 };
const PUSHES_APART = 0.2;
const OTHER_SIDE = 0.4;
const LASTS = 9;
const MOVES = 2;
const OVER = 5.5;
const LEAST = 0.01;

function spotOf(from: Spread["from"], who: Who, touched?: Touched): Touched {
  if (from === "finger") return touched!;
  return from === "middle" ? MIDDLE : placeOf(who, from);
}

function feltBy(event: Happening, piece: Piece): Felt {
  const spread = SPREADS[event.kind];
  const [x, y] = [piece.x - event.x, piece.y - event.y];
  const far = Math.hypot(x, y) + 0.001;
  const mine = !spread.sided || piece.x < MIDDLE.x === (event.who === "you");
  const reach = event.kind === "touch" ? piece.feels : spread.reach;
  return {
    late: far / spread.speed,
    strength:
      spread.strength * (mine ? 1 : OTHER_SIDE) * Math.max(0, Math.min(1, 1.2 - far / reach)),
    dx: x / far,
    dy: y / far,
    pushes: spread.pushes ?? 1,
  };
}

/**
 * What happens in the duel, as the table's things feel it: it starts at a point, runs outwards and
 * gets weaker, so what is far away moves later and less.
 */
export class Happenings {
  all: Happening[] = [];

  add(kind: EventKind, who: Who, at: number, touched?: Touched): Happening {
    const { x, y } = spotOf(SPREADS[kind].from, who, touched);
    const event = {
      ...touched,
      kind,
      who,
      at,
      x,
      y,
      felt: new Map<Piece, Felt>(),
    };
    this.all.push(event);
    return event;
  }

  forget(now: number): void {
    while (this.all[0] && now - this.all[0].at > LASTS) this.all.shift();
  }

  /**
   * Calls `each` for every push a piece feels now. When it is over the piece keeps what it was sent
   * on for good, as much as `keeps` says. A piece that nothing pushes is calm.
   */
  feel(
    piece: Piece,
    now: number,
    each: Push,
    keeps?: (event: Happening, strength: number) => number,
  ): void {
    piece.calm = true;
    for (const event of this.all) {
      let felt = event.felt.get(piece);
      if (!felt) event.felt.set(piece, (felt = feltBy(event, piece)));
      if (felt.strength <= LEAST) continue;
      const first = now - event.at - felt.late;
      for (let push = 0; push < felt.pushes; push += 1) {
        const age = first - push * PUSHES_APART;
        if (age <= 0) break;
        each(event, age, felt.strength, felt.dx, felt.dy);
        piece.calm &&= age > MOVES;
      }
      if (first <= OVER) continue;
      if (keeps) piece.kept += felt.pushes * keeps(event, felt.strength);
      felt.strength = 0;
    }
  }
}
