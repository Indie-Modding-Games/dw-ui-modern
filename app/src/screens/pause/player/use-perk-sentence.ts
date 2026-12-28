import { filled, useText, useTexts } from "../../../contract/text";

const KEY = "pause_menu.perk.";
const BETWEEN = "  /  ";

/** "fishing_line_bonus=2,birth_lifetime_hours=24" */
const perksOf = (line: string) =>
  line
    .split(",")
    .filter((perk) => perk.includes("="))
    .map((perk) => {
      const [name = "", value = ""] = perk.split("=");
      return { key: KEY + name, name, value, signed: Number(value) > 0 ? `+${value}` : value };
    });

/** What the perks of a level give, in words. */
export function usePerkSentence(line: string): string {
  const perks = perksOf(line);
  const none = useText("pause_menu.perks_none");
  const texts = useTexts(perks.map(({ key }) => key));
  if (perks.length === 0) return none;
  return perks
    .map(({ key, name, value, signed }, at) =>
      texts[at] === key ? `${name} ${signed}` : filled(texts[at] ?? "", { value, signed }),
    )
    .join(BETWEEN);
}
