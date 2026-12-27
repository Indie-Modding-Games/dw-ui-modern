import { dateNow, factNow, minuteNow, numberNow, timeOf } from "./facts";
import { keptOr } from "./kept";
import type { Asks } from "./use-asks";
import type { Words } from "./words";

const MINUTES = 60;
export const HOURS = { dawn: 6, morning: 9, noon: 12, dusk: 18, night: 21 } as const;
export type HourName = keyof typeof HOURS;

/** Whether the partner lives the days that are jumped. */
export const AGES = "ages";

export const daysWords = (days: number): Words =>
  Math.abs(days) === 1
    ? { key: days === 1 ? "dev_menu.day_after" : "dev_menu.day_before" }
    : { key: "dev_menu.days_on", values: { days } };
export const hoursWords = (hours: number): Words => ({
  key: "dev_menu.hours_on",
  values: { hours },
});

interface Jump {
  line: string;
  back: boolean;
  /** What the quick page repeats; a date has none, as it is there already. */
  words?: Words;
}

function jump(asks: Asks, to: Jump): void {
  const ages = keptOr(AGES, false);
  if (factNow("can_jump") !== true) return asks.refuse("dev_menu.no_jump");
  if (ages && to.back) return asks.refuse("dev_menu.no_back");
  const before = minuteNow();
  asks.run({
    lines: [`date("${to.line}${ages ? " ages" : ""}")`],
    outcome: () =>
      minuteNow() === before
        ? null
        : { ...dateNow(), after: `, ${timeOf(numberNow("hour"), numberNow("minute"))}` },
    again: to.words ? { words: to.words, go: (then) => jump(then, to) } : null,
  });
}

export function toDay(asks: Asks, year: number, day: number): void {
  const now = numberNow("year");
  const back = year < now || (year === now && day < numberNow("day"));
  jump(asks, { line: `to ${year} ${day}`, back });
}

export const byDays = (asks: Asks, days: number): void =>
  jump(asks, { line: `days ${days}`, back: days < 0, words: daysWords(days) });

export const byHours = (asks: Asks, hours: number): void =>
  jump(asks, { line: `hours ${hours}`, back: false, words: hoursWords(hours) });

export function toHour(asks: Asks, name: HourName): void {
  const now = numberNow("hour") * MINUTES + numberNow("minute");
  jump(asks, { line: `hour ${HOURS[name]}`, back: HOURS[name] * MINUTES < now });
}

export function toCup(asks: Asks): void {
  const day = numberNow("next_cup");
  if (day < 1) return asks.refuse("dev_menu.no_cup");
  toDay(asks, numberNow("year") + (day <= numberNow("day") ? 1 : 0), day);
}
