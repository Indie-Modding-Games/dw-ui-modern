import type { Answer } from "../../contract/names";
import { useText } from "../../contract/text";

const twoDigits = (value: number): string => String(value).padStart(2, "0");

export function useClockTime(clock: Answer<"clock.now">): string {
  return useText("hud.clock.time", {
    hour: twoDigits(clock.hour),
    minute: twoDigits(clock.minute),
  });
}
