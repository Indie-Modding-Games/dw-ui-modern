import type { ScreenName } from "../../src/contract/names";

/** The screens that fill the window; the others keep to a size for a monitor. As in the host's Fit.cpp. */
const WHOLE: ReadonlySet<ScreenName> = new Set([
  "battle",
  "card_deck",
  "card_duel",
  "card_duel_hub",
  "card_market",
  "coop_battle",
  "coop_duel",
  "curling_hud",
  "fishing_hud",
  "main_menu",
  "naming_box",
  "new_game_mode",
  "new_game_rules",
  "new_game_randomizer",
  "online_hub",
  "online_profile",
  "online_room",
  "online_rooms",
  "save_slots",
  "skin_picker",
  "software_notice",
  "tournament_bracket",
  "tournament_match",
  "versus",
  "world_map",
]);

const WIDTH = 960;
const HEIGHT = 720;
const NARROWEST = 0.75;
const LINES = 960;
const STEP = 0.5;

const clamp = (value: number, least: number, most: number): number =>
  Math.min(Math.max(value, least), most);

const monitorUnit = (height: number): number =>
  Math.max(Math.floor(height / LINES / STEP) * STEP, 1);

/** How many pixels a dp takes in a window with these screens open: `unitOf` of the host's Fit.cpp. */
export function unitOf(width: number, height: number, open: readonly ScreenName[]): number {
  const fullness = clamp(
    NARROWEST + ((width / height - 1) * (1 - NARROWEST)) / (WIDTH / HEIGHT - 1),
    NARROWEST,
    1,
  );
  const whole = clamp(Math.min(height / HEIGHT, width / WIDTH) * fullness, 0.5, 8);
  return open.some((name) => WHOLE.has(name)) ? whole : Math.min(whole, monitorUnit(height));
}
