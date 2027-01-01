import { type Letters, PIXEL, SAIRA } from "../parts/letter-widths";
import type { PerSkin } from "./use-skin";

/** How wide the fonts of each skin write. app/skin-package puts those of a package here. */
export const LETTERS: PerSkin<Letters> = { pixel: PIXEL, astra: SAIRA };
