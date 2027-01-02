import { bridge } from "./bridge";
import { figureAt } from "./figures";
import medal from "./pictures/medal.svg";
import minimap from "./pictures/minimap.svg";
import partner from "./pictures/partner.svg";
import player from "./pictures/player.svg";
import saving from "./pictures/saving.svg";

/** What stands for the pictures that the game draws while it runs, which screens ask for by name. */
const DRAWN: Readonly<Record<string, string>> = {
  "host:minimap": minimap,
  "host:runtime/medal-figure": medal,
  "host:runtime/partner-portrait": partner,
  "host:runtime/player-portrait": player,
  "host:runtime/save-figure": saving,
};

export function standIns(): void {
  bridge.__simulatorPicture = (source) => DRAWN[source] ?? figureAt(source) ?? source;
}
