import type { AnyMock } from "@adoriona/orion-host/mock";
import { conform, MODULES } from "./recorded/schema";
import { parameter, recording } from "./recorded/state";

/** Those that never take the input. */
const PASSIVE = new Set([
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

/** Those open in the recorded state, one with the input last. */
const RECORDED = Object.keys(recording.screen)
  .filter((name) => recording.screen[name])
  .sort((one, other) => Number(PASSIVE.has(other)) - Number(PASSIVE.has(one)))
  .join(",");

/** The screens the address opens, the last one with the input: `?open=hud,partner_menu`. */
const OPEN = parameter("open", RECORDED || "main_menu").split(",");

export default {
  module: "screen",
  state: Object.fromEntries(
    Object.entries(MODULES.screen!.state!).map(([name, type]) => [
      name,
      conform(type, { open: OPEN.includes(name), modal: !PASSIVE.has(name) }),
    ]),
  ),
  start: (host) => {
    const top = OPEN.at(-1)!;
    host.set("host.top", PASSIVE.has(top) ? "" : top);
  },
} satisfies AnyMock;
