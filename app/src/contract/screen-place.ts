import type { ScreenName } from "./names";

/**
 * Where a screen stands: in the `middle` of what no cut-out covers, at a `side` of the window, which only a cut-out on
 * that side moves, or over the `picture`, where it keeps off a cut-out by itself.
 */
export type Place = "middle" | "side" | "picture";

/** The screens that follow the picture, take a share of the window or change place. */
const ON_THE_PICTURE: readonly ScreenName[] = [
  "hud",
  "field_numbers",
  "battle",
  "lives_box",
  "care_hud",
  "coop_hud",
  "world_map",
  "calendar",
  "notebook",
  "ds_settings",
  "curling_hud",
  "versus",
  "partner_menu",
  "software_notice",
  "ui_notice",
  "touch_layout_editor",
  "coop_battle",
  "coop_trade",
  "coop_duel",
];

const AT_A_SIDE: readonly ScreenName[] = [
  "fishing_hud",
  "tamer_look",
  "save_indicator",
  "stream_notice",
  "screenshot_notice",
  "bug_report",
];

const PLACES: ReadonlyMap<ScreenName, Place> = new Map([
  ...ON_THE_PICTURE.map((name) => [name, "picture"] as const),
  ...AT_A_SIDE.map((name) => [name, "side"] as const),
]);

export const placeOf = (name: ScreenName): Place => PLACES.get(name) ?? "middle";
