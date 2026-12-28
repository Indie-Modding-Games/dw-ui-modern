import type { Letters } from "../../parts/FitLabel";
import type { PerSkin } from "../../skins/use-skin";

/** The letters of the online screens, as their sheets set them. */
export const TITLE: Letters = { face: "body", size: 30 };
export const SMALL: Letters = { face: "small", size: 26 };
export const FINE: Letters = { face: "small", size: 22 };
/** Names: large in Retro, small in Astra. */
export const NAMES: PerSkin<Letters> = { pixel: TITLE, astra: SMALL };
