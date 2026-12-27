import { useLayoutEffect } from "react";
import { send } from "../../contract/game";
import * as ease from "./ease";
import { Held } from "./held";
import { coverOf, type Pose, Poses } from "./poses";
import { isStill, Timeline } from "./timeline";

export type CardSound =
  | "draw"
  | "evolve"
  | "hit"
  | "knockout"
  | "look_close"
  | "look_open"
  | "place"
  | "points"
  | "shuffle"
  | "slide"
  | "step"
  | "tick"
  | "turn"
  | "win";

export type Shade = "light" | "shadow";
type Strength = readonly [seconds: number, strength: number];

export const shadeOf = (card: string): string => `${card}:shade`;

interface CoverHow {
  keep?: boolean;
  /** The strength it starts with. */
  from?: number;
}

/** All that moves on one screen. */
export class Mover {
  readonly timeline = new Timeline();
  readonly poses = new Poses(this.timeline);
  readonly held = new Held();
  #asked = 0;

  /** The game reads the sounds before the first card moves. */
  open(): void {
    send("card_sound", "");
  }

  /** Asks for a sound when its moment comes; one still waiting when everything lands is left out. */
  play(sound: CardSound, at = 0): void {
    if (isStill()) return;
    this.#asked += 1;
    const done = () => send("card_sound", sound);
    this.timeline.add({ key: `sound ${this.#asked}`, at, seconds: 0, passes: true, done });
  }

  /** A number that runs from one value to another. */
  count(name: string, at: number, seconds: number, from: number, to: number): void {
    if (from === to) return;
    this.timeline.add({
      key: `count ${name}`,
      at,
      seconds,
      step: (time) =>
        this.held.set(name, Math.round(from + (to - from) * ease.out(time / seconds))),
      done: () => this.held.set(name, undefined),
    });
  }

  /** The veil of light or shadow over a card, with its strength along the steps. */
  cover(card: string, shade: Shade, at: number, steps: readonly Strength[], how?: CoverHow): void {
    const id = coverOf(card);
    this.held.set(shadeOf(card), shade);
    const legs = steps.map(([seconds, opacity]) => ({ seconds, ease: ease.sway, opacity }));
    this.poses.walk(id, { at, from: { opacity: how?.from ?? 0 }, keep: how?.keep }, legs);
  }

  uncover(card: string): void {
    this.timeline.stop(coverOf(card));
    this.poses.clear(coverOf(card));
  }

  /** What leaves is still drawn while it fades (see `Leaving`). */
  leave(id: string, seconds: number, to: Partial<Pose> = {}, done?: () => void): void {
    this.held.set(id, true);
    const gone = () => {
      this.held.set(id, undefined);
      done?.();
    };
    this.poses.walk(id, { done: gone }, [{ seconds, ease: ease.both, opacity: 0, ...to }]);
  }
}

/** Lands what still moves when its screen goes. */
export function useLanding(mover: Mover): void {
  useLayoutEffect(() => () => mover.timeline.finish(), [mover]);
}
