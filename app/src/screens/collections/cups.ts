import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";

export interface Cup {
  id: string;
  name: string;
  grade: string;
  banner: string;
  added: boolean;
  won: boolean;
  day: "today" | "tomorrow" | "";
  /** Whether the game tells who may enter. */
  entry: boolean;
  admits: boolean;
  stages: string[];
  attributes: string[];
  specialties: string[];
  species: number;
  curling: { mode: string; teams: number } | null;
}

export const CUP_FILTERS = ["all", "today", "not_won", "added", "curling"] as const;
const DEFAULT_MODE = "singles";
const DEFAULT_TEAMS = 2;

const listOf = (text: string) => text.split(",").filter(Boolean);

export function useCups(): Cup[] {
  const count = useSetting("collections.cups.count") ?? 0;
  const ids = usePlaces("collections.cup.<n>.id");
  const names = usePlaces("collections.cup.<n>.name");
  const grades = usePlaces("collections.cup.<n>.grade");
  const banners = usePlaces("collections.cup.<n>.banner");
  const added = usePlaces("collections.cup.<n>.added");
  const won = usePlaces("collections.cup.<n>.won");
  const today = usePlaces("collections.cup.<n>.today");
  const tomorrow = usePlaces("collections.cup.<n>.tomorrow");
  const entry = usePlaces("collections.cup.<n>.entry");
  const admits = usePlaces("collections.cup.<n>.admits");
  const stages = usePlaces("collections.cup.<n>.stages");
  const attributes = usePlaces("collections.cup.<n>.attributes");
  const specialties = usePlaces("collections.cup.<n>.specialties");
  const species = usePlaces("collections.cup.<n>.species");
  const curling = usePlaces("collections.cup.<n>.curling");
  const modes = usePlaces("collections.cup.<n>.mode");
  const teams = usePlaces("collections.cup.<n>.teams");
  return Array.from({ length: count }, (_, index) => {
    const at = String(index);
    return {
      id: ids.text(at),
      name: names.text(at),
      grade: grades.text(at),
      banner: banners.text(at),
      added: added.on(at),
      won: won.on(at),
      day: today.on(at) ? "today" : tomorrow.on(at) ? "tomorrow" : "",
      entry: entry.on(at),
      admits: admits.on(at),
      stages: listOf(stages.text(at)),
      attributes: listOf(attributes.text(at)),
      specialties: listOf(specialties.text(at)),
      species: species.number(at),
      curling: curling.on(at)
        ? {
            mode: modes.text(at) || DEFAULT_MODE,
            teams: teams.has(at) ? teams.number(at) : DEFAULT_TEAMS,
          }
        : null,
    };
  });
}
