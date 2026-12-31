import type { OwnScreens } from "../../../contract/own-screen";
import * as care_menu from "./care_menu";
import * as new_game_randomizer from "./new_game_randomizer";
import * as new_game_rules from "./new_game_rules";
import * as partner_menu from "./partner_menu";
import * as pause_menu from "./pause_menu";

/** The screens that Astra lays out and moves its own way. The rest are the common ones, with its sheets. */
export const SCREENS: OwnScreens = {
  care_menu,
  new_game_randomizer,
  new_game_rules,
  partner_menu,
  pause_menu,
};
