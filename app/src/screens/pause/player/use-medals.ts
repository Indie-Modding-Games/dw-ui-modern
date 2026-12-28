import { usePlaces } from "../../../contract/places";
import { useTexts } from "../../../contract/text";
import { useNumbers } from "./use-numbers";

export const MEDALS = 15;
export const MEDAL_COLUMNS = 5;
const LINES = [0, 1, 2];

export const MEDAL_PLACES = Array.from({ length: MEDALS }, (_, at) => at);

export function useMedals(): readonly boolean[] {
  const held = useNumbers("player.medals.held");
  return MEDAL_PLACES.map((at) => (held[at] ?? 0) !== 0);
}

/** The name and the lines of a medal the player holds; nothing of another one. */
export function useMedalTexts(at: number, held: boolean): { name: string; lines: string[] } {
  const names = usePlaces("player.medal.<n>.name");
  const lines = usePlaces("player.medal.<n>.line.<n>");
  const keys = [names.text(`${at}`), ...LINES.map((line) => lines.text(`${at}.${line}`))];
  const [name = "", ...rest] = useTexts(held ? keys : ["", "", "", ""]);
  return { name, lines: rest };
}
