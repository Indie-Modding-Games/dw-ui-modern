import { useSetting } from "../../contract/game";
import type { Words } from "./words";

export interface MenuDate {
  day: number;
  year: number;
  date: Words;
  time: { hour: number; minute: number };
}

export function useDate(): MenuDate {
  const day = useSetting("dev_menu.day") ?? 0;
  const year = useSetting("dev_menu.year") ?? 0;
  const hour = useSetting("dev_menu.hour") ?? 0;
  const minute = useSetting("dev_menu.minute") ?? 0;
  const date = { key: "dev_menu.date", values: { day, year } };
  return { day, year, date, time: { hour, minute } };
}
