import * as ease from "./ease";
import type { Timeline } from "./timeline";

/** Where a thing is drawn, away from its own place: dp, degrees and shares of its size. */
export interface Pose {
  x: number;
  y: number;
  angle: number;
  scale: number;
  /** 180 shows the back of a card. */
  turn: number;
  opacity: number;
}

export interface Leg extends Partial<Pose> {
  seconds: number;
  ease?: ease.Ease;
  /** How high its way curves, which makes it a flight. */
  arc?: number;
}

export interface Walk {
  /** Where it starts; without it, where it is. */
  from?: Partial<Pose>;
  at?: number;
  blocks?: boolean;
  /** Whether it stays at the end instead of going back to its own place. */
  keep?: boolean;
  done?: () => void;
}

type Attach = (element: HTMLElement | null) => void;

const REST: Pose = { x: 0, y: 0, angle: 0, scale: 1, turn: 0, opacity: 1 };
const HALF_TURN = 90;
const THINNEST = 0.02;
const RADIAN = Math.PI / 180;
/** A card in flight turns in the middle of its way, so both of its sides are seen. */
const TURN = { from: 0.28, lasts: 0.4 };
const LOWER: Partial<Pose> = { y: 8, opacity: 0 };

const BEHIND = ":back";
export const backOf = (id: string): string => `${id}${BEHIND}`;
export const coverOf = (id: string): string => `${id}:cover`;

const within = (value: number): number => Math.max(0, Math.min(1, value));

function transformOf({ x, y, angle, turn, scale }: Pose): string {
  const width = Math.max(THINNEST, Math.abs(Math.cos(turn * RADIAN)));
  return (
    `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${angle.toFixed(2)}deg) ` +
    `scale(${(scale * width).toFixed(4)}, ${scale.toFixed(4)})`
  );
}

function between(from: Pose, to: Pose, k: number): Pose {
  const way = (name: keyof Pose) => from[name] + (to[name] - from[name]) * k;
  return {
    x: way("x"),
    y: way("y"),
    angle: way("angle"),
    scale: way("scale"),
    turn: way("turn"),
    opacity: way("opacity"),
  };
}

/** The things of a screen that move, by name, over the places the screen gives them. */
export class Poses {
  readonly #timeline: Timeline;
  readonly #elements = new Map<string, HTMLElement>();
  readonly #attached = new Map<string, Attach>();
  readonly #rests = new Map<string, string>();
  readonly #held = new Map<string, Pose>();
  readonly #hidden = new Set<string>();

  constructor(timeline: Timeline) {
    this.#timeline = timeline;
  }

  /** The `ref` of a thing; `rest` is the transform it has when nothing moves it. */
  ref(id: string, rest = ""): Attach {
    this.#rests.set(id, rest);
    const known = this.#attached.get(id);
    if (known) return known;
    const attach: Attach = (element) => {
      if (element) this.#elements.set(id, element);
      else this.#elements.delete(id);
      this.#draw(id.endsWith(BEHIND) ? id.slice(0, -BEHIND.length) : id);
    };
    this.#attached.set(id, attach);
    return attach;
  }

  element(id: string): HTMLElement | undefined {
    return this.#elements.get(id);
  }

  now(id: string): Pose {
    return this.#held.get(id) ?? REST;
  }

  isHeld(id: string): boolean {
    return this.#held.has(id);
  }

  put(id: string, pose: Partial<Pose>): void {
    const at = { ...REST, ...pose };
    this.#held.set(id, { ...at, opacity: within(at.opacity) });
    this.#draw(id);
  }

  clear(id: string): void {
    if (this.#held.delete(id)) this.#draw(id);
  }

  /** Keeps a thing out of sight, whatever its pose. */
  hide(id: string, on: boolean): void {
    if (this.#hidden.has(id) === on) return;
    if (on) this.#hidden.add(id);
    else this.#hidden.delete(id);
    this.#draw(id);
  }

  /** Draws a thing over the others, or back in its layer. */
  raise(id: string, layer: number | null): void {
    this.#elements.get(id)?.style.setProperty("z-index", layer === null ? null : `${layer}`);
  }

  walk(id: string, how: Walk, steps: readonly Leg[]): void {
    let last: Pose = { ...REST, ...(how.from ?? this.now(id)) };
    let total = 0;
    const legs = steps.map((step) => {
      const { seconds, ease: _ease, arc: _arc, ...goal } = step;
      const leg = { begins: total, step, from: last, to: { ...last, ...goal } };
      total += seconds;
      last = leg.to;
      return leg;
    });
    this.#timeline.add({
      key: id,
      at: how.at,
      seconds: total,
      blocks: how.blocks,
      step: (time) => {
        const leg = legs.filter((one) => time >= one.begins).at(-1) ?? legs[0]!;
        const share = Math.min(1, (time - leg.begins) / leg.step.seconds);
        const at = between(leg.from, leg.to, (leg.step.ease ?? ease.both)(share));
        if (leg.step.arc !== undefined) {
          const turned = ease.sway(within((share - TURN.from) / TURN.lasts));
          at.y -= leg.step.arc * 4 * share * (1 - share);
          at.turn = leg.from.turn + (leg.to.turn - leg.from.turn) * turned;
        }
        this.put(id, at);
      },
      done: () => {
        if (!how.keep) this.clear(id);
        how.done?.();
      },
    });
  }

  /** A thing that appears: from a little lower, or `from`, as it fades in. */
  enter(id: string, seconds: number, from: Partial<Pose> = LOWER, at = 0): void {
    const home = { x: 0, y: 0, scale: 1, opacity: 1 };
    this.walk(id, { from, at }, [{ seconds, ease: ease.out, ...home }]);
  }

  #draw(id: string): void {
    const element = this.#elements.get(id);
    if (!element) return;
    const pose = this.#held.get(id);
    const rest = this.#rests.get(id) ?? "";
    element.style.setProperty("transform", pose ? transformOf(pose) : rest);
    const opacity = this.#hidden.has(id) ? "0" : (pose?.opacity.toFixed(3) ?? null);
    element.style.setProperty("opacity", opacity);
    const away = pose !== undefined && pose.turn > HALF_TURN;
    this.#elements.get(backOf(id))?.style.setProperty("opacity", away ? "1" : null);
  }
}
