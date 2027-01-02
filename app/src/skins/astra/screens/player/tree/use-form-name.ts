import { useText } from "../../../../../contract/text";
import { UNKNOWN } from "../../../../../screens/pause/player/chart/requirements";
import type { Cell } from "../../../../../screens/pause/player/chart/use-chart";

/** The name of a form, or the game's sign for one that the player does not know. */
export const useFormName = (form: Cell | undefined): string =>
  useText(form ? (form.raised ? form.name : UNKNOWN) : "");
