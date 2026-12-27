import { grouped, numberNow } from "./facts";
import type { Asks } from "./use-asks";

export interface PartnerValue {
  id: StatId;
  label: string;
  /** What the whole bar stands for. */
  top: number;
  step: number;
  low: number;
  /** What confirm sets, the top when left out. */
  best?: number;
}

const STATS = ["hp", "mp", "offense", "defense", "speed", "brains"] as const;
const CARES = ["happiness", "discipline", "tiredness", "care", "lives", "weight"] as const;
export type StatId = (typeof STATS)[number] | (typeof CARES)[number];

const stat = (id: StatId, short: string, top: number, step: number): PartnerValue => ({
  id,
  label: `pause_menu.evoreq.stat.${short}`,
  top,
  step,
  low: 1,
});
const feeling = (id: StatId, best?: number): PartnerValue => ({
  id,
  label: `partner_menu.${id}`,
  top: 100,
  step: 10,
  low: 0,
  best,
});

export const STAT_VALUES: readonly PartnerValue[] = [
  stat("hp", "hp", 9999, 100),
  stat("mp", "mp", 9999, 100),
  stat("offense", "off", 999, 10),
  stat("defense", "def", 999, 10),
  stat("speed", "spd", 999, 10),
  stat("brains", "brn", 999, 10),
];
export const CARE_VALUES: readonly PartnerValue[] = [
  feeling("happiness"),
  feeling("discipline"),
  feeling("tiredness", 0),
  { id: "care", label: "partner_menu.care_mistakes", top: 20, step: 1, low: 0, best: 0 },
  { id: "lives", label: "dev_menu.lives", top: 3, step: 1, low: 1 },
  { id: "weight", label: "partner_menu.weight", top: 99, step: 1, low: 1 },
];

const lineOf = (id: StatId, value: number) => `partner_set("${id} ${value}")`;

/** What each button of the partner runs. */
const PRESSES = {
  heal: ['heal("")'],
  all_max: [...STAT_VALUES.map(({ id, top }) => lineOf(id, top)), 'heal("")'],
  care_full: [
    lineOf("care", 0),
    lineOf("discipline", 100),
    lineOf("happiness", 100),
    lineOf("tiredness", 0),
  ],
  learn: ['learn_all("")'],
  sleep: ['sleep("")'],
  toilet: ['toilet("")'],
} as const;
export type PressId = keyof typeof PRESSES;

export const pressPartner = (asks: Asks, id: PressId): void =>
  asks.run({ lines: PRESSES[id], outcome: () => ({ key: `dev_menu.${id}` }) });

export function setValue(asks: Asks, { id, label, top, low }: PartnerValue, value: number): void {
  asks.run({
    lines: [lineOf(id, Math.max(low, Math.min(top, value)))],
    outcome: () => ({
      key: "dev_menu.option",
      name: label,
      values: { value: grouped(numberNow(`partner.${id}`)) },
    }),
  });
}

/** To the next round number: 1234 goes to 1300 or to 1200. */
export function turnValue(asks: Asks, value: PartnerValue, by: number): void {
  const steps = numberNow(`partner.${value.id}`) / value.step;
  setValue(asks, value, (by > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * value.step);
}
