import type { Viewer } from "../../simulation/viewer";
import type { View } from "../../view/view";
import type { Words } from "../words";

/** What a control draws itself with. */
export interface Drawing {
  view: View;
  words: Words;
  change: Viewer["change"];
  restart: Viewer["restart"];
}

/** One control of the panel. It is made again with each view. */
export type Control = (drawing: Drawing) => HTMLElement;
