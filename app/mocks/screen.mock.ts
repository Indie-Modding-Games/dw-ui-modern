import type { AnyMock } from "@adoriona/orion-host/mock";
import { conform, MODULES } from "./recorded/schema";
import { parameter, recording } from "./recorded/state";
import { isModal, setOpen } from "./recorded/windows";

/** Those open in the recorded state, one with the input last. */
const RECORDED = Object.keys(recording.screen)
  .filter((name) => recording.screen[name])
  .sort((one, other) => Number(isModal(one)) - Number(isModal(other)))
  .join(",");

/** The screens the address opens, the last one with the input: `?open=hud,partner_menu`. */
const OPEN = parameter("open", RECORDED || "main_menu").split(",");

export default {
  module: "screen",
  state: Object.fromEntries(
    Object.entries(MODULES.screen!.state!).map(([name, type]) => [
      name,
      conform(type, { open: false, modal: isModal(name) }),
    ]),
  ),
  start: (host) => {
    for (const name of OPEN) if (name) setOpen(host, name, true, isModal(name));
  },
} satisfies AnyMock;
