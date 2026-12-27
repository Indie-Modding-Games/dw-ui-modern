import { getState, type StateKey } from "@adoriona/orion-host";
import type { SettingName } from "../../contract/names";
import type { Words } from "./words";

type OfMenu<Name> = Name extends `dev_menu.${infer Fact}`
  ? Fact extends `${string}<${string}`
    ? never
    : Fact
  : never;
export type Fact = OfMenu<SettingName>;

const HOURS = 24;
const MINUTES = 60;

/** What the game says now, for what is asked of it and for what came of it. */
export const factNow = (name: Fact): unknown => getState(`setting.dev_menu.${name}` as StateKey);
export const numberNow = (name: Fact): number => Math.floor(Number(factNow(name)) || 0);

/** 12345 as "12 345". */
export const grouped = (number: number): string =>
  String(Math.floor(number)).replace(/\B(?=(\d{3})+$)/g, " ");

export const timeOf = (hour: number, minute: number): string =>
  `${hour}:${String(minute).padStart(2, "0")}`;

export const dateNow = (): Words => ({
  key: "dev_menu.date",
  values: { day: numberNow("day"), year: numberNow("year") },
});

/** The minutes since the first day. */
export function minuteNow(): number {
  const days = (numberNow("year") - 1) * numberNow("days_per_year") + numberNow("day") - 1;
  return (days * HOURS + numberNow("hour")) * MINUTES + numberNow("minute");
}
