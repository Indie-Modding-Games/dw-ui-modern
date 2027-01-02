import { useControls } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useTexts } from "../../contract/text";
import { type Face, textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { CHANGE_TARGET } from "./commands";
import { INTRO_EVENTS, STATE_EVENTS } from "./use-orders";

/** The letters of the hints and of the weather's names, in dp. */
interface Letters {
  hints: number;
  names: number;
  face: Face;
}
const LETTERS: PerSkin<Letters> = {
  pixel: { hints: 22, names: 16, face: "small" },
  astra: { hints: 20, names: 15, face: "body" },
};
/** What goes round a key, between two hints and round them all. */
const HINT = { key: 24, between: 14, sides: 32 };
const WEATHER = { left: 16, icon: 54, mark: 32 };

export interface Hint {
  actions: readonly string[];
  text: string;
}

/** How wide the row of hints is. */
export function useHintsWidth(hints: readonly Hint[]): number {
  const { hints: letters, face } = useSkin(LETTERS);
  const texts = useTexts(hints.map(({ text }) => text));
  const controls = useControls(hints.flatMap(({ actions }) => actions));
  if (hints.length === 0) return 0;
  const keys = controls.reduce(
    (sum, { label }) => sum + textWidth(label, face) * letters + HINT.key,
    0,
  );
  const words = texts.reduce((sum, text) => sum + textWidth(text, face) * letters, 0);
  return keys + words + HINT.between * (hints.length - 1) + HINT.sides;
}

/** The hints of a battle, as far as their width goes. */
function hintsOf(helper: boolean, canTarget: boolean): Hint[] {
  const bag = { actions: ["menu"], text: "battle.prompt.bag" };
  if (helper) return [bag, { actions: ["extra"], text: "battle.prompt.cheer" }];
  const target = { actions: ["battle_target"], text: "battle.folder.target" };
  return [
    { actions: ["nav_left", "nav_right"], text: "battle.prompt.choose" },
    { actions: ["confirm"], text: "battle.prompt.command" },
    ...(canTarget ? [target] : []),
    bag,
  ];
}

/** How wide the hints of the battle on show are; 0 when the partner fights alone. */
export function useFightHints(): number {
  const state = useQuery("battle.state", STATE_EVENTS);
  const commands = useQuery("battle.commands", INTRO_EVENTS) ?? [];
  const canTarget = commands.some(
    ({ command, available }) => command === CHANGE_TARGET && available,
  );
  const alone = !state || (commands.length === 0 && !state.bag.available && !state.helper);
  return useHintsWidth(alone ? [] : hintsOf(state.helper, canTarget));
}

/** How far the weather reaches from the left with the names of its two rows. */
export function useWeatherEnd(rows: readonly string[]): number {
  const { names, face } = useSkin(LETTERS);
  return rows
    .filter((row) => row !== "")
    .reduce(
      (sum, row) => sum + WEATHER.mark + textWidth(row, face) * names,
      WEATHER.left + WEATHER.icon,
    );
}
