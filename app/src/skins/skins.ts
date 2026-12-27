import type { SkinId } from "./ids";

export interface Skin {
  id: SkinId;
  /** A proper name, the same in every language. */
  name: string;
  /** What the game keeps as the player's choice; the classic UI has a skin of that name too. */
  saved: string;
}

const RETRO: Skin = { id: "pixel", name: "Retro", saved: "pixel" };
const ASTRA: Skin = { id: "astra", name: "Astra", saved: "devvago" };

export const SKINS: readonly Skin[] = [RETRO, ASTRA];

/** What the game may have saved. The classic UI has two more skins: each opens the nearest one. */
const SAVED: Readonly<Record<string, Skin>> = {
  pixel: RETRO,
  original: RETRO,
  devvago: ASTRA,
  ribbon: ASTRA,
};

export const skinOf = (saved = ""): Skin => SAVED[saved] ?? RETRO;
