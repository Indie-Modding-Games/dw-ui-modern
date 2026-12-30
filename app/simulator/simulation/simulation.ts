import type { MockHost } from "@adoriona/orion-host/mock";
import { pictures } from "virtual:simulator-content";
import { device, look, player } from "../../mocks/recorded/player";
import { play, type Recording } from "../../mocks/recorded/state";
import { readTexts } from "../../mocks/recorded/texts";
import { isModal, setOpen } from "../../mocks/recorded/windows";
import { settings } from "../../mocks/setting.mock";
import type { ScreenName } from "../../src/contract/names";
import { SKINS } from "../../src/skins/skins";
import { addressOf, type View } from "../view/address";
import { BACKDROPS } from "../stage/pictures";
import { type Scene, sceneOf } from "../scenes";
import { SCREEN_NAMES } from "../content/screens";
import type { Stage } from "../stage/stage";

const SIDES = ["left", "top", "right", "bottom"] as const;
/** Enough for the closed screens to leave the page, so that the next ones ask for all that they show. */
const LEAVE_MS = 40;
/** Enough for a page to be there and take a key. */
const PAGE_MS = 150;

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

const savedSkin = (view: View): string => SKINS.find(({ id }) => id === view.skin)!.saved;

/** The small pictures of the player's own copy may not be there to show; the ones drawn for this interface are. */
const DRAWN_ITEMS = pictures.size === 0 ? { item_art: "retail" } : {};

/** Stands where the game does: it publishes a scene and opens its screens. */
export class Simulation {
  readonly #host: MockHost;
  readonly #stage: Stage;
  readonly #listeners = new Set<(view: View) => void>();
  #view: View;
  #shown: View | undefined;
  #work = Promise.resolve();

  constructor(host: MockHost, stage: Stage, first: View) {
    this.#host = host;
    this.#stage = stage;
    this.#view = first;
    addEventListener("resize", () => {
      this.#stage.refit();
      this.#publishLook();
    });
  }

  get view(): View {
    return this.#view;
  }

  /** Calls `listener` now and with each view that comes. */
  follow(listener: (view: View) => void): void {
    this.#listeners.add(listener);
    listener(this.#view);
  }

  /** Changes what is given. Another scene comes with its own screens. */
  change(change: Partial<View>): Promise<void> {
    const open = change.scene && !change.open ? { open: undefined } : {};
    this.#view = { ...this.#view, ...open, ...change };
    history.replaceState(null, "", addressOf(this.#view) || location.pathname);
    for (const listener of this.#listeners) listener(this.#view);
    return this.show();
  }

  /** Shows the view that was asked for last, once the one before is there. */
  show(): Promise<void> {
    this.#work = this.#work.then(async () => {
      const view = this.#view;
      if (view === this.#shown) return;
      const before = this.#shown;
      this.#shown = view;
      if (
        before &&
        before.scene === view.scene &&
        before.open === view.open &&
        before.language === view.language
      ) {
        this.#dress(view, view.open ?? sceneOf(view.scene).open);
        return;
      }
      await this.#stageScene(view);
    });
    return this.#work;
  }

  /** Shows the scene from its start again. */
  restart(): Promise<void> {
    this.#shown = undefined;
    return this.show();
  }

  async #stageScene(view: View): Promise<void> {
    const scene = sceneOf(view.scene);
    const recorded = await scene.read(view.language);
    for (const name of SCREEN_NAMES) setOpen(this.#host, name, false);
    await pause(LEAVE_MS);
    if (player.language !== view.language || !this.#host.get("host.look")?.width) {
      player.language = view.language;
    }
    await readTexts();
    play(this.#withChoices(recorded, view));
    for (const [name, value] of Object.entries(settings())) {
      this.#host.set(`setting.${name}` as never, value as never);
    }
    const open = view.open ?? scene.open;
    this.#showBackdrop(scene);
    this.#dress(view, open);
    this.#open(open);
    if (!view.open) await this.#press(scene.keys?.[view.skin] ?? []);
  }

  #withChoices(recorded: Recording, view: View): Recording {
    const { language } = view;
    const setting = { ...recorded.setting, ...DRAWN_ITEMS, ui_skin: savedSkin(view), language };
    return { ...recorded, setting };
  }

  #dress(view: View, open: readonly ScreenName[]): void {
    player.skin = savedSkin(view);
    player.pad = view.pad;
    this.#stage.fit(view.size, open);
    this.#host.set("setting.ui_skin", player.skin);
    for (const [at, side] of SIDES.entries()) {
      this.#host.set(`setting.safe_area.${side}`, view.cut[at]!);
    }
    this.#host.set("host.device", device());
    this.#publishLook();
  }

  #publishLook(): void {
    this.#host.set("host.look", look());
  }

  #open(open: readonly ScreenName[]): void {
    for (const name of open) setOpen(this.#host, name, true, isModal(name));
  }

  /** Presses keys as the player would, to reach a page that only the screen knows of. */
  async #press(keys: readonly string[]): Promise<void> {
    for (const key of keys) {
      await this.#stage.settled();
      await pause(PAGE_MS);
      dispatchEvent(new KeyboardEvent("keydown", { key }));
    }
  }

  #showBackdrop({ backdrop }: Scene): void {
    this.#stage.showBackdrop(BACKDROPS[backdrop]);
  }
}
