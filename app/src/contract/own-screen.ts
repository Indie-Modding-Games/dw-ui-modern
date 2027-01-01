import type { ComponentType } from "react";
import type { ScreenName } from "./names";
import type { Place } from "./screen-place";
import type { Room } from "./safe-area";

/** What the file of a screen that a skin draws itself has: `skins/<skin>/screens/<name>.tsx`. */
export interface OwnScreen {
  default: ComponentType;
  /** Where it stands; where the common one does when left out. */
  place?: Place;
  /** The least it is laid out for, in dp; what the common one needs when left out. */
  room?: Room;
}

export type OwnScreens = Readonly<Partial<Record<ScreenName, OwnScreen>>>;
