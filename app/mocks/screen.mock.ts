import type { AnyMock } from "@adoriona/orion-host/mock";
import { conform, MODULES } from "./recorded/schema";
import { parameter } from "./recorded/state";

/** The screens the address opens, the last one with the input: `?open=hud,partner_menu`. */
const OPEN = parameter("open", "main_menu").split(",");

export default {
  module: "screen",
  state: Object.fromEntries(
    Object.entries(MODULES.screen!.state!).map(([name, type]) => [
      name,
      conform(type, { open: OPEN.includes(name), modal: name !== "hud" }),
    ]),
  ),
  start: (host) => host.set("host.top", OPEN.at(-1)!),
} satisfies AnyMock;
