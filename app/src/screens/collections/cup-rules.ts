import { useText, useTexts } from "../../contract/text";
import type { Cup } from "./cups";

const STAGES = new Map([
  ["in_training", 2],
  ["rookie", 3],
  ["champion", 4],
  ["ultimate", 5],
  ["mega", 6],
]);
const SPECIALTIES = ["fire", "battle", "air", "earth", "ice", "mech", "filth"];

/** The card keeps a place for each. */
const LINES = 4;

const attributeKey = (name: string) => `collections.attribute.${name}`;
const stageKey = (name: string) =>
  STAGES.has(name) ? `pause_menu.chart_level.${STAGES.get(name)}` : attributeKey(name);
const specialtyKey = (name: string) =>
  SPECIALTIES.includes(name)
    ? `partner_menu.tech.category.${SPECIALTIES.indexOf(name)}`
    : attributeKey(name);

function useNamed(rule: string, keys: string[]): string {
  const label = useText(`collections.rule.${rule}`);
  const names = useTexts(keys);
  return keys.length > 0 ? `${label} ${names.join(", ")}` : "";
}

/** Who may enter a cup, a line for each rule. */
export function useCupRules(cup: Cup): string[] {
  const { entry, curling, species } = cup;
  const stages = useNamed("stages", cup.stages.map(stageKey));
  const attributes = useNamed("attributes", cup.attributes.map(attributeKey));
  const specialties = useNamed("specialties", cup.specialties.map(specialtyKey));
  const kinds = useText("collections.rule.species", { count: species });
  const open = useText("collections.entry_open");
  const counter = useText("collections.entry_counter");
  const mode = useText(`collections.mode.${curling?.mode ?? ""}`);
  const sheets = useText("collections.rule.curling", { mode, teams: curling?.teams ?? 0 });
  const asked = [stages, attributes, specialties, species > 0 ? kinds : ""].filter(Boolean);
  const free = entry || cup.added ? open : counter;
  const rules = entry && asked.length > 0 ? asked : [free];
  if (curling) rules.push(sheets);
  return Array.from({ length: LINES }, (_, at) => rules[at] ?? "");
}
