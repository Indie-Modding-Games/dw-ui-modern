import type { ScreenName } from "../../src/contract/names";
import type { Window } from "../../mocks/recorded/player";
import { BACKDROPS, type Backdrop } from "./backdrops";
import type { Size } from "./size";
import { unitOf } from "./unit";

const MOST_FRAMES = 60;

const px = (value: number): string => `${value}px`;

/** The game's window: as large as the page or of a size of its own, which is made smaller to fit in. */
export class Stage {
  readonly #frame: HTMLElement;
  readonly #window: HTMLElement;
  readonly #backdrop: HTMLElement;
  #size: Size | undefined;
  #open: readonly ScreenName[] = [];
  #scale = 1;

  constructor(frame: HTMLElement, window: HTMLElement, backdrop: HTMLElement) {
    this.#frame = frame;
    this.#window = window;
    this.#backdrop = backdrop;
  }

  get #pixels(): Size {
    return this.#size ?? { width: innerWidth, height: innerHeight };
  }

  /** The window as the game tells it, in dp. */
  window(): Window {
    const { width, height } = this.#pixels;
    const unit = unitOf(width, height, this.#open);
    return { width: width / unit, height: height / unit, unit };
  }

  /** How many pixels of the page a dp takes. */
  get scale(): number {
    return this.#scale;
  }

  fit(size: Size | undefined, open: readonly ScreenName[]): void {
    this.#size = size;
    this.#open = open;
    this.refit();
  }

  /** Shows what is behind the screens. */
  showBackdrop(backdrop: Backdrop): void {
    const picture = BACKDROPS[backdrop];
    this.#backdrop.style.backgroundImage = picture && `url("${picture}")`;
  }

  /** Waits until a screen has the focus, but not for one that never takes it. */
  async settled(): Promise<void> {
    for (let frame = 0; frame < MOST_FRAMES; frame++) {
      if (this.#window.contains(document.activeElement)) return;
      await new Promise(requestAnimationFrame);
    }
  }

  refit(): void {
    const { width, height } = this.#pixels;
    const shown = Math.min(1, innerWidth / width, innerHeight / height);
    const dp = this.window();
    this.#scale = dp.unit * shown;
    Object.assign(this.#frame.style, { width: px(width * shown), height: px(height * shown) });
    Object.assign(this.#window.style, {
      width: px(dp.width),
      height: px(dp.height),
      transform: `scale(${this.#scale})`,
    });
  }
}
