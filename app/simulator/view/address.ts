import type { ScreenName } from "../../src/contract/names";
import type { SkinId } from "../../src/skins/ids";
import { SKINS } from "../../src/skins/skins";
import { isLanguage, type Language } from "../content/languages";
import { FIRST_SCENE, SCENES, type SceneId } from "../scenes";
import { isScreen } from "../content/screens";
import type { Size } from "../stage/stage";

export const PADS = ["letters", "shapes", "positions", "touch"] as const;
export type Pad = (typeof PADS)[number] | "";
/** Left, top, right and bottom, in pixels of the window. */
export type Cut = readonly [number, number, number, number];

/** All that the page shows. The address has what is not as at first. */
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

const NO_CUT: Cut = [0, 0, 0, 0];
const FIRST: View = {
  scene: FIRST_SCENE,
  open: undefined,
  skin: SKINS[0]!.id,
  language: "en",
  pad: "",
  size: undefined,
  cut: NO_CUT,
};
const LEAST = 240;
const MOST = 7680;

const oneOf = <Value extends string>(values: readonly Value[], given: string | null) =>
  values.find((value) => value === given);

export function sizeFrom(text: string | null): Size | undefined {
  const [, width, height] = /^(\d+)x(\d+)$/.exec(text ?? "") ?? [];
  const size = { width: Number(width), height: Number(height) };
  const fits = Object.values(size).every((side) => side >= LEAST && side <= MOST);
  return fits ? size : undefined;
}

export const sizeText = (size: Size | undefined): string =>
  size ? `${size.width}x${size.height}` : "";

export function cutFrom(text: string | null): Cut {
  const [left = 0, top = 0, right = 0, bottom = 0] = (text ?? "")
    .split(",")
    .map((side) => Math.max(0, Number(side) || 0));
  return [left, top, right, bottom];
}

/** What the address asks for. A value that nothing knows is as if it were not there. */
export function viewFrom(search: string): View {
  const given = new URLSearchParams(search);
  const open = given.get("open")?.split(",").filter(isScreen);
  const language = given.get("language");
  return {
    scene: SCENES.find(({ id }) => id === given.get("scene"))?.id ?? FIRST.scene,
    open: open?.length ? open : undefined,
    skin:
      oneOf(
        SKINS.map(({ id }) => id),
        given.get("skin"),
      ) ?? FIRST.skin,
    language: isLanguage(language) ? language : FIRST.language,
    pad: oneOf(PADS, given.get("pad")) ?? FIRST.pad,
    size: sizeFrom(given.get("size")),
    cut: cutFrom(given.get("cut")),
  };
}

export function addressOf(view: View): string {
  const parts: [name: string, value: string, first: string][] = [
    ["scene", view.scene, FIRST.scene],
    ["open", view.open?.join(",") ?? "", ""],
    ["skin", view.skin, FIRST.skin],
    ["language", view.language, FIRST.language],
    ["pad", view.pad, FIRST.pad],
    ["size", sizeText(view.size), ""],
    ["cut", view.cut.join(","), NO_CUT.join(",")],
  ];
  const told = parts.filter(([, value, first]) => value !== first);
  return told.length ? `?${told.map(([name, value]) => `${name}=${value}`).join("&")}` : "";
}
