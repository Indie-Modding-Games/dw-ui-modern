// The skin that this build dresses, if there is one: DW_SKIN names its folder.
import { existsSync } from "node:fs";
import { SKIN_IDS, type SkinId } from "../src/skins/ids.ts";
import { readSkin } from "./manifest.ts";

export const SKIN = process.env.DW_SKIN ? readSkin(process.env.DW_SKIN) : undefined;

/** The skins that this build has: the two of the game, or the base that the package dresses. */
export const BUILT_SKINS: readonly SkinId[] = SKIN ? [SKIN.base] : SKIN_IDS;

/** The package's `fonts/body.ttf` or `small.ttf`, or the one given. */
export function fontFile(own: "body" | "small", otherwise: string): string {
  const file = SKIN && `${SKIN.folder}/fonts/${own}.ttf`;
  return file && existsSync(file) ? file : otherwise;
}
