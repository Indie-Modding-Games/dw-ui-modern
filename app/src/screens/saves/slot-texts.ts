import { type Places, usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";

const SEPARATOR = " · ";
const HOUR = 3600;
const MINUTE = 60;

/** What the game knows of the saves, a column for each thing. */
export function useSlots() {
  return {
    kind: usePlaces("save.slot.<n>.kind"),
    number: usePlaces("save.slot.<n>.number"),
    state: usePlaces("save.slot.<n>.state"),
    pack: usePlaces("save.slot.<n>.pack"),
    nickname: usePlaces("save.slot.<n>.nickname"),
    species: usePlaces("save.slot.<n>.species"),
    speciesKey: usePlaces("save.slot.<n>.species_key"),
    map: usePlaces("save.slot.<n>.map"),
    mapKey: usePlaces("save.slot.<n>.map_key"),
    mode: usePlaces("save.slot.<n>.mode"),
    modeKey: usePlaces("save.slot.<n>.mode_key"),
    randomizer: usePlaces("save.slot.<n>.randomizer"),
    played: usePlaces("save.slot.<n>.play_seconds"),
    updated: usePlaces("save.slot.<n>.updated"),
  } satisfies Record<string, Places>;
}
export type Slots = ReturnType<typeof useSlots>;

function clock(seconds: number): string {
  const minutes = Math.floor(seconds / MINUTE) % MINUTE;
  return `${Math.floor(seconds / HOUR)}:${String(minutes).padStart(2, "0")}`;
}

/** The name in the player's language, or the one the save keeps. */
const useNamed = (key: string, saved: string) => useText(key) || saved;

function usePartner(slots: Slots, at: string): string {
  const species = useNamed(slots.speciesKey.text(at), slots.species.text(at));
  const nickname = slots.nickname.text(at);
  return nickname === "" || nickname === species ? species : `${nickname} (${species})`;
}

function useMode(slots: Slots, at: string): string {
  const known = useText(slots.modeKey.text(at));
  const unknown = useText("modes.unknown_name");
  const code = slots.randomizer.text(at);
  const run = useText("new_game_randomizer.slot", { code });
  const unnamed = slots.modeKey.text(at) === "" && slots.mode.text(at) !== "";
  const name = unnamed ? unknown : known;
  return [name, code === "" ? "" : run].filter((part) => part !== "").join(SEPARATOR);
}

/** A save in two lines: the partner and its mode, then the place, the time and the date. */
export function useSlotLines(slots: Slots, entry: number): readonly [string, string] {
  const at = `${entry}`;
  const state = slots.state.text(at);
  const saved = state === "saved";
  const stateText = useText(saved ? "" : `save.slots.${state}`, { pack: slots.pack.text(at) });
  const autosave = slots.kind.text(at) === "autosave";
  const number = useText("save.slots.autosave", { number: slots.number.number(at) });
  const partner = usePartner(slots, at);
  const map = useNamed(slots.mapKey.text(at), slots.map.text(at));
  const mode = useMode(slots, at);
  if (!saved) return [stateText, ""];
  const who = mode === "" ? partner : `${partner}  -  ${mode}`;
  const when = [map, clock(slots.played.number(at)), slots.updated.text(at)];
  return [autosave ? `${number}  ${who}` : who, when.filter((part) => part !== "").join("  ")];
}
