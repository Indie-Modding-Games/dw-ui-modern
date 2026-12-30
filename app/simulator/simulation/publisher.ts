import type { MockHost } from "@adoriona/orion-host/mock";
import { pictures } from "virtual:simulator-content";
import { device, look, player } from "../../mocks/recorded/player";
import { play, type Recording } from "../../mocks/recorded/state";
import { readTexts } from "../../mocks/recorded/texts";
import { isModal, setOpen } from "../../mocks/recorded/windows";
import { settings } from "../../mocks/setting.mock";
import type { ScreenName } from "../../src/contract/names";
import type { SkinId } from "../../src/skins/ids";
import { SKINS } from "../../src/skins/skins";
import { SCREEN_NAMES } from "../content/screens";
import type { View } from "../view/view";

const SIDES = ["left", "top", "right", "bottom"] as const;

const savedSkin = (skin: SkinId): string => SKINS.find(({ id }) => id === skin)!.saved;

/** The small pictures of the player's own copy may not be there to show; the ones drawn for this interface are. */
const DRAWN_ITEMS = pictures.size === 0 ? { item_art: "retail" } : {};

/** Tells the screens what the game would. It knows of no scene: only of what the mocks are to answer. */
export class Publisher {
  readonly #host: MockHost;

  constructor(host: MockHost) {
    this.#host = host;
  }

  openScreens(open: readonly ScreenName[]): void {
    for (const name of open) setOpen(this.#host, name, true, isModal(name));
  }

  closeScreens(): void {
    for (const name of SCREEN_NAMES) setOpen(this.#host, name, false);
  }

  /** Makes the recording the one that the mocks answer with, and publishes every setting, the empty ones too. */
  async publish(recorded: Recording, { language, skin }: View): Promise<void> {
    player.language = language;
    await readTexts();
    const choices = { ...DRAWN_ITEMS, ui_skin: savedSkin(skin), language };
    play({ ...recorded, setting: { ...recorded.setting, ...choices } });
    for (const [name, value] of Object.entries(settings())) this.#set(name, value);
  }

  /** What the player and the window choose, whatever the scene. */
  publishChoices({ skin, pad, cut }: View): void {
    player.skin = savedSkin(skin);
    player.pad = pad;
    this.#set("ui_skin", player.skin);
    for (const [at, side] of SIDES.entries()) this.#set(`safe_area.${side}`, cut[at]);
    this.#host.set("host.device", device());
    this.publishLook();
  }

  publishLook(): void {
    this.#host.set("host.look", look());
  }

  #set(setting: string, value: unknown): void {
    this.#host.set(`setting.${setting}` as never, value as never);
  }
}
