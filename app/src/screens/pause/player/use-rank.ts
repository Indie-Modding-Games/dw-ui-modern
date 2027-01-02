import { useText } from "../../../contract/text";

/** The title of a level, for the ones that have one. */
export function useRank(level: number): string {
  const key = `main.game_menu_level_titles.${String(level).padStart(4, "0")}`;
  const title = useText(key);
  return title === key ? "" : title;
}
