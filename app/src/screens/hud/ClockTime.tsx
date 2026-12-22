import { useQueryPart } from "../../contract/query";
import { useText } from "../../contract/text";

const twoDigits = (value = 0): string => String(value).padStart(2, "0");

/** Apart from the rest of the screen, so a minute that passes renders only what shows it. */
export function ClockTime() {
  const hour = useQueryPart("clock.now", (clock) => clock.hour);
  const minute = useQueryPart("clock.now", (clock) => clock.minute);
  return useText("hud.clock.time", { hour: twoDigits(hour), minute: twoDigits(minute) });
}
