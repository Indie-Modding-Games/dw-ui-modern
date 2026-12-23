import { useSetting } from "../../contract/game";
import { FloatingNumber } from "../../parts/FloatingNumber";

const MOST = 8;
/** Each number is so many values: its place, how far it moved, how much, its kind and its icon. */
const VALUES = 7;
const PIXEL = 3;
const KINDS: Readonly<Record<number, "poison" | "gain">> = { 12: "poison", 11: "gain" };
const ICONS: Readonly<Record<number, string>> = {
  1: "battle.number_icon.hp",
  2: "battle.number_icon.mp",
  3: "battle.number_icon.offense",
  4: "battle.number_icon.defense",
  5: "battle.number_icon.speed",
};

function numbersOf(text: string): number[][] {
  const values = text.split(/\s+/).filter((word) => word !== "");
  const count = Math.min(MOST, Math.floor(values.length / VALUES));
  return Array.from({ length: count }, (_, at) =>
    values.slice(at * VALUES, (at + 1) * VALUES).map(Number),
  );
}

/** What a story scene does to the partner's health, over it. */
export function FieldNumbers() {
  const numbers = numbersOf(useSetting("field.numbers") ?? "");
  return numbers.map(([left = 0, top = 0, x = 0, y = 0, value = 0, kind = 0, icon = 0], at) => (
    <FloatingNumber
      key={at}
      place={{ left, top, across: x * PIXEL, down: y * PIXEL }}
      value={value}
      kind={KINDS[kind] ?? ""}
      icon={ICONS[Math.floor(icon)] ?? ""}
    />
  ));
}
