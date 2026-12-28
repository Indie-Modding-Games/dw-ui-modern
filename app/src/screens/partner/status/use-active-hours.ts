import { useSetting } from "../../../contract/game";
import { usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";

const NIGHT = 5;
const NIGHT_LETTERS = 5;
/** Where the name of each part of the day starts in the original's text. */
const STARTS = [0, 7, 16, 22, 29];

function partOfDay(pattern: number, night: string, others: string): string {
  if (pattern === NIGHT) return night.slice(-NIGHT_LETTERS);
  const letters = [...others];
  const start = STARTS[pattern];
  if (start === undefined || letters.length <= STARTS.at(-1)!) return "";
  return letters
    .slice(start, STARTS[pattern + 1])
    .join("")
    .trim();
}

const two = (hour: number): string => String(hour).padStart(2, "0");

/** When the partner is awake: its hours, or the part of the day it likes. */
export function useActiveHours(inHours: boolean): string {
  const awake = usePlaces("partner.awake.<id>");
  const pattern = Math.floor(useSetting("partner.profile.active") ?? -1);
  const night = useText("main.status_view_labels.0001");
  const others = useText("main.status_view_labels.0002");
  return inHours
    ? `${two(awake.number("wake_hour"))}-${two(awake.number("sleepy_hour"))}`
    : partOfDay(pattern, night, others);
}
