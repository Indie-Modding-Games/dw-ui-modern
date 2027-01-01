import type { ScreenName } from "./names";
import type { Room } from "./safe-area";

/** The room a menu is laid out for, in dp. */
export const MENU: Room = { width: 960, height: 720 };
/** For a menu that has a size of its own for each window. */
const ANY: Room = { width: 0, height: 0 };
/** The one window of a new game, which the game opens as two screens. */
const NEW_GAME: Room = { width: 1200, height: 712 };
/** A question or a short list, which keeps the large letters a player asked for. */
const BOX: Room = { width: 700, height: 440 };

/** The screens that need less, or that need any room though they stand over the field. */
const NEEDS: Partial<Record<ScreenName, Room>> = {
  battle: { width: 960, height: 600 },
  dialog: BOX,
  sleep_menu: BOX,
  care_menu: { width: 700, height: 480 },
  egg_box: BOX,
  destination_choice: BOX,
  fishing_notice: BOX,
  fishing_bait: { width: 700, height: 600 },
  dev_menu: { width: 1216, height: 700 },
  new_game_rules: NEW_GAME,
  new_game_randomizer: NEW_GAME,
  pause_menu: ANY,
  ds_settings: MENU,
  partner_menu: MENU,
  versus: MENU,
  coop_trade: MENU,
  coop_duel: MENU,
};

/** The least a screen is laid out for; undefined when it fits any window by itself. */
export const needOf = (name: ScreenName, overField: boolean): Room | undefined =>
  NEEDS[name] ?? (overField ? undefined : MENU);
