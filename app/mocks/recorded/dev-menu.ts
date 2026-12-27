import type { MockHost } from "@adoriona/orion-host/mock";
import { recording } from "./state";

const DAYS = 30;
const now: Record<string, unknown> = {};
let answers = 1;

/** What the developer's menu asks of the game, as far as its pages show it. */
export function runLine(line: string, host: MockHost): void {
  const set = (name: string, value: unknown) => {
    now[name] = value;
    host.set(`setting.dev_menu.${name}` as never, value as never);
  };
  const number = (name: string) => Number(now[name] ?? recording.setting[`dev_menu.${name}`]);
  const [, call = "", args = ""] = /^(\w+)\("(.*)"\)$/.exec(line) ?? [];
  const [first = "", second = "", third = ""] = args.split(" ");
  if (call === "partner_set") set(`partner.${first}`, Number(second));
  else if (call === "story_set") set(first, Number(second));
  else if (call === "clock_speed") set("clock_speed", Number(first));
  else if (call === "date" && first === "hour") set("hour", Number(second));
  else if (call === "date" && first === "to") {
    set("year", Number(second));
    set("day", Number(third));
  } else if (call === "date" && first === "days") {
    const day = (number("year") - 1) * DAYS + number("day") - 1 + Number(second);
    set("year", Math.floor(day / DAYS) + 1);
    set("day", (day % DAYS) + 1);
  }
  set("answer", ++answers);
}
