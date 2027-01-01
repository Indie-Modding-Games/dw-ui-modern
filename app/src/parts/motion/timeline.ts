import { getState } from "@adoriona/orion-host";

const SECOND = 1000;
/** The most a drawn frame counts: a slow one would eat a movement. */
const LONGEST_FRAME = 0.1;
const FAST = 0.5;

export interface Track {
  /** A track takes the place of the one with its key. */
  key: string;
  /** When it starts, in seconds from now. */
  at?: number;
  seconds: number;
  /** Runs with 0 as it is added, so a thing waits where it will leave from. */
  step?: (time: number) => void;
  done?: () => void;
  /** Whether what comes next waits for it. */
  blocks?: boolean;
  /** Whether it is left out when everything lands at once. */
  passes?: boolean;
}

interface Running extends Track {
  at: number;
  time: number;
  pace: number;
}

export const isStill = (): boolean =>
  getState("setting.card_motion") === "off" || getState("setting.reduced_motion") === true;

export const isFast = (): boolean => getState("setting.card_motion") === "fast";

/** How long a movement takes of its normal time. */
export const paceNow = (): number => (isFast() ? FAST : 1);

/** What is moving on a screen now, counted once a drawn frame while there is something. */
export class Timeline {
  #tracks: Running[] = [];
  #frame: number | null = null;
  #last: number | null = null;

  add(track: Track): void {
    const old = this.#drop(track.key);
    old?.done?.();
    this.#tracks.push({
      ...track,
      at: track.at ?? 0,
      time: 0,
      pace: paceNow(),
    });
    track.step?.(0);
    this.#frame ??= requestAnimationFrame(this.#count);
  }

  stop(key: string): void {
    this.#drop(key);
  }

  isBusy(): boolean {
    return this.#tracks.some((track) => track.blocks);
  }

  /** When the last of what has to be seen ends, in seconds from now. */
  ends(): number {
    const left = this.#tracks.map((one) => (one.blocks ? one.at + one.seconds - one.time : 0));
    return Math.max(0, ...left);
  }

  /** How long a track still lasts, in its own seconds; 0 for one that is not there. */
  left(key: string): number {
    const track = this.#tracks.find((one) => one.key === key);
    return track ? track.at + track.seconds - track.time : 0;
  }

  /** Everything lands at once. */
  finish(): void {
    for (let track = this.#tracks.shift(); track; track = this.#tracks.shift()) {
      if (!track.passes) land(track);
    }
  }

  readonly #count = (now: number): void => {
    const seconds = this.#last === null ? 0 : (now - this.#last) / SECOND;
    this.#last = now;
    this.#frame = null;
    this.#tick(Math.min(seconds, LONGEST_FRAME));
    if (this.#tracks.length > 0) this.#frame ??= requestAnimationFrame(this.#count);
    else this.#last = null;
  };

  #tick(seconds: number): void {
    const ended: Running[] = [];
    for (const track of [...this.#tracks]) {
      track.time += seconds / track.pace;
      const time = track.time - track.at;
      if (time >= track.seconds) ended.push(track);
      else if (time > 0) track.step?.(time);
    }
    for (const track of ended) {
      if (!this.#tracks.includes(track)) continue;
      this.#drop(track.key);
      land(track);
    }
  }

  #drop(key: string): Running | undefined {
    const place = this.#tracks.findIndex((track) => track.key === key);
    return place < 0 ? undefined : this.#tracks.splice(place, 1)[0];
  }
}

function land(track: Running): void {
  track.step?.(track.seconds);
  track.done?.();
}
