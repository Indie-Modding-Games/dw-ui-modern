import type { MockHost } from "@adoriona/orion-host/mock";
import type { ScreenName } from "../../src/contract/names";

/** Those that never take the input. */
const PASSIVE: ReadonlySet<string> = new Set<ScreenName>([
  "hud",
  "care_hud",
  "coop_hud",
  "evolution_notice",
  "save_indicator",
  "story_textbox",
  "ui_notice",
  "field_item_notice",
  "money_box",
  "lives_box",
]);

/** The open screens that take the input, the one that has it last. */
let modals: string[] = [];

export const isModal = (screen: string): boolean => !PASSIVE.has(screen);

export function setOpen(host: MockHost, screen: string, open: boolean, modal = true): void {
  host.set(`screen.${screen}` as never, { open, modal, args: {} } as never);
  modals = modals.filter((other) => other !== screen);
  if (open && modal) modals.push(screen);
  host.set("host.top", modals.at(-1) ?? "");
}
