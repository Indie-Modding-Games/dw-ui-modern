import type { View } from "../view/view";

/** What the panel, the address and the game's commands need of the simulation: the view, and to change it. */
export interface Viewer {
  readonly view: View;
  /** Calls `listener` now and with each view that comes. */
  follow(listener: (view: View) => void): void;
  /** Changes what is given. Another scene comes with its own screens. */
  change(change: Partial<View>): Promise<void>;
  /** Shows the scene from its start again. */
  restart(): Promise<void>;
}
