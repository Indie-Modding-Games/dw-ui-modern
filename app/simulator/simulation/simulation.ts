import { recordingOf, sceneOf } from "../scenes";
import type { Stage } from "../stage/stage";
import type { View } from "../view/view";
import type { Publisher } from "./publisher";
import type { Viewer } from "./viewer";

/** Enough for the closed screens to leave the page, so that the next ones ask for all that they show. */
const LEAVE_MS = 40;
/** Enough for a page to be there and take a key. */
const PAGE_MS = 150;

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

const isSameScene = (one: View, other: View): boolean =>
  one.scene === other.scene && one.open === other.open && one.language === other.language;

const screensOf = ({ open, scene }: View) => open ?? sceneOf(scene).open;

/** Stands where the game does: it publishes a scene and opens its screens. */
export class Simulation implements Viewer {
  readonly #publisher: Publisher;
  readonly #stage: Stage;
  readonly #listeners = new Set<(view: View) => void>();
  #view: View;
  #shown: View | undefined;
  #work = Promise.resolve();

  constructor(publisher: Publisher, stage: Stage, first: View) {
    this.#publisher = publisher;
    this.#stage = stage;
    this.#view = first;
    addEventListener("resize", () => {
      this.#stage.refit();
      this.#publisher.publishLook();
    });
  }

  get view(): View {
    return this.#view;
  }

  follow(listener: (view: View) => void): void {
    this.#listeners.add(listener);
    listener(this.#view);
  }

  change(change: Partial<View>): Promise<void> {
    const open = change.scene && !change.open ? { open: undefined } : {};
    this.#view = { ...this.#view, ...open, ...change };
    for (const listener of this.#listeners) listener(this.#view);
    return this.show();
  }

  restart(): Promise<void> {
    this.#shown = undefined;
    return this.show();
  }

  /** Shows the view that was asked for last, once the one before is there. */
  show(): Promise<void> {
    this.#work = this.#work.then(async () => {
      const view = this.#view;
      const before = this.#shown;
      if (view === before) return;
      this.#shown = view;
      if (before && isSameScene(before, view)) this.#dress(view);
      else await this.#stageScene(view);
    });
    return this.#work;
  }

  async #stageScene(view: View): Promise<void> {
    const scene = sceneOf(view.scene);
    const recorded = await recordingOf(scene, view.language);
    this.#publisher.closeScreens();
    await pause(LEAVE_MS);
    await this.#publisher.publish(recorded, view);
    this.#stage.showBackdrop(scene.backdrop);
    this.#dress(view);
    this.#publisher.openScreens(screensOf(view));
    if (!view.open) await this.#press(scene.keys?.[view.skin] ?? []);
  }

  #dress(view: View): void {
    this.#stage.fit(view.size, screensOf(view));
    this.#publisher.publishChoices(view);
  }

  /** Presses keys as the player would, to reach a page that only the screen knows of. */
  async #press(keys: readonly string[]): Promise<void> {
    for (const key of keys) {
      await this.#stage.settled();
      await pause(PAGE_MS);
      dispatchEvent(new KeyboardEvent("keydown", { key }));
    }
  }
}
