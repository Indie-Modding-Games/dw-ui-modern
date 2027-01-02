import type { Tab } from "../../../../screens/pause/player/tabs";
import type { PagesLook } from "../../../../screens/pause/player/use-player-pages";

/** Those with something to choose inside. */
export const WITH_CURSOR: ReadonlySet<Tab> = new Set(["player", "chart", "card", "city"]);
/** Those that are drawn as in every skin. */
export const SHARED: ReadonlySet<Tab> = new Set(["card", "city", "perks"]);

export const LOOK: PagesLook = {
  tabs: ["player", "chart", "card", "city"],
  withCursor: WITH_CURSOR,
  keys: true,
};
