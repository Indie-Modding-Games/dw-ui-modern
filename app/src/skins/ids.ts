/** The names of the skins in the code and in the folders. */
export const SKIN_IDS = ["pixel", "astra"] as const;

export type SkinId = (typeof SKIN_IDS)[number];
