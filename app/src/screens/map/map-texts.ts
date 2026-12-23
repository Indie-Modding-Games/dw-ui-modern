import { useSetting } from "../../contract/game";
import type { SettingName } from "../../contract/names";
import { usePlaces } from "../../contract/places";
import { useText, useTexts } from "../../contract/text";

/** What a place the player does not know is called. */
export const UNKNOWN = "???";
export const LIST = " · ";

/** The text of a key without the spaces the game keeps around its names. */
export const useName = (key: string | null | undefined): string => useText(key ?? "").trim();

type NamedSetting = Extract<SettingName, `world_map.${string}`>;

/** The name behind a setting, "" when it is not known. */
export const useNameOf = (setting: NamedSetting): string =>
  useName(String(useSetting(setting) ?? ""));

export const wordsOf = (list: string | null | undefined): string[] =>
  (list ?? "").split(",").filter((word) => word !== "");

export const serviceKey = (service: string): string => `world_map.service.${service}`;

export const useServices = (list: string | null | undefined): string[] =>
  useTexts(wordsOf(list).map(serviceKey));

export interface Mate {
  row: number;
  id: number;
  name: string;
  species: string;
  fighting: boolean;
  /** Whether the player may go there now. */
  go: boolean;
  shown: boolean;
  picked: boolean;
  left: number;
  top: number;
}

/** The other players of the co-op game. */
export function useMates(): Mate[] {
  const count = useSetting("world_map.players") ?? 0;
  const ids = usePlaces("world_map.player.<n>.id");
  const names = usePlaces("world_map.player.<n>.name");
  const nameKeys = usePlaces("world_map.player.<n>.name_key");
  const numbers = usePlaces("world_map.player.<n>.number");
  const species = usePlaces("world_map.player.<n>.partner");
  const fighting = usePlaces("world_map.player.<n>.fighting");
  const go = usePlaces("world_map.player.<n>.go");
  const shown = usePlaces("world_map.player.<n>.shown");
  const picked = usePlaces("world_map.player.<n>.picked");
  const left = usePlaces("world_map.player.<n>.left");
  const top = usePlaces("world_map.player.<n>.top");
  const rows = Array.from({ length: count }, (_, row) => `${row}`);
  const given = useTexts(rows.map((row) => nameKeys.text(row)));
  return rows.map((row, at) => ({
    row: at,
    id: ids.number(row),
    name: names.text(row) || (given[at] ?? "").replace("{number}", numbers.text(row)),
    species: species.text(row),
    fighting: fighting.on(row),
    go: go.on(row),
    shown: shown.on(row),
    picked: picked.on(row),
    left: left.number(row),
    top: top.number(row),
  }));
}
