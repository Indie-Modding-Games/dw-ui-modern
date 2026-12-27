import { useTexts } from "../../contract/text";

/** The word that the game's own screens use for an action, for those that have one. */
const KNOWN: Readonly<Record<string, string>> = {
  move_up: "prompt.key.up",
  move_down: "prompt.key.down",
  move_left: "prompt.key.left",
  move_right: "prompt.key.right",
  sprint: "pause_menu.sprint",
  confirm: "common.accept",
  cancel: "common.back",
  menu: "hud.menu",
  pause: "pause_menu.title.main",
  settings: "pause_menu.title.options",
  care: "care_menu.title",
  world_map: "world_map.title",
  scoop: "poop_care.prompt.scoop",
  help: "shop_job.haggle.rules",
  battle_stance_aggressive: "battle.stance.aggressive",
  battle_stance_defend: "battle.stance.guard",
  battle_stance_hold: "battle.stance.hold",
  battle_stance_distance: "battle.stance.distance",
  battle_speed: "pause_menu.battle_speed",
  map_zoom_out: "world_map.zoom_out",
  map_goal: "world_map.goal",
  map_filters: "card_deck.hint.filters",
  map_back: "common.back",
  card_charge: "card_duel.hint.charge",
  card_look: "card_duel.hint.look",
  deck_remove: "card_deck.hint.remove",
  deck_filters: "card_deck.hint.filters",
  deck_complete: "card_deck.menu.complete",
  deck_rename: "card_deck.menu.rename",
  deck_menu: "card_deck.hint.menu",
};
const EXTRA = "controls.extra";
const SLOT = "controls.slot";
const NUMBERED: Readonly<Record<string, readonly [key: string, number: number]>> = {
  alt: [EXTRA, 1],
  extra: [EXTRA, 2],
  battle_slot_1: [SLOT, 1],
  battle_slot_2: [SLOT, 2],
  battle_slot_3: [SLOT, 3],
  battle_slot_4: [SLOT, 4],
};

const keyOf = (action: string): string =>
  NUMBERED[action]?.[0] ?? KNOWN[action] ?? (action && `controls.${action}`);

/** The names of some actions in the player's language. */
export function useActionNames(actions: readonly string[]): string[] {
  const texts = useTexts(actions.map(keyOf));
  return actions.map((action, at) =>
    texts[at].replace("{number}", String(NUMBERED[action]?.[1] ?? "")),
  );
}

export const groupKey = (group: string): string =>
  group === "map" ? "world_map.title" : `controls.group.${group}`;
