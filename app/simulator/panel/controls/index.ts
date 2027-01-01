import { actions } from "./actions";
import type { Control } from "./control";
import { cut } from "./cut";
import { languages } from "./languages";
import { pads } from "./pads";
import { scenes } from "./scenes";
import { screens } from "./screens";
import { sizes } from "./sizes";
import { skins } from "./skins";
import { steps } from "./steps";

/** From top to bottom. */
export const CONTROLS: readonly Control[] = [
  scenes,
  steps,
  skins,
  languages,
  screens,
  pads,
  sizes,
  cut,
  actions,
];
