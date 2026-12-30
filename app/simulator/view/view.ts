import type { ScreenName } from "../../src/contract/names";
import type { SkinId } from "../../src/skins/ids";
import { SKINS } from "../../src/skins/skins";
import type { Language } from "../content/languages";
import { FIRST_SCENE, type SceneId } from "../scenes";
import type { Size } from "../stage/size";

export const PADS = ["letters", "shapes", "positions", "touch"] as const;
/** The marks of the pad's buttons; without them, the keyboard. */
export type Pad = (typeof PADS)[number] | "";
/** Left, top, right and bottom, in pixels of the window. */
export type Cut = readonly [number, number, number, number];

/** All that the page shows. */
export interface View {
  scene: SceneId;
  /** Other screens over the scene's data, the last one with the input. */
  open: readonly ScreenName[] | undefined;
  skin: SkinId;
  language: Language;
  pad: Pad;
  /** The size of the window; without one it is the page's. */
  size: Size | undefined;
  cut: Cut;
}

export const FIRST: View = {
  scene: FIRST_SCENE,
  open: undefined,
  skin: SKINS[0]!.id,
  language: "en",
  pad: "",
  size: undefined,
  cut: [0, 0, 0, 0],
};
