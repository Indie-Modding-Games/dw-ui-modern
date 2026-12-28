import { useControls } from "../../contract/game";
import { useTexts } from "../../contract/text";
import { type Face, textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";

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
