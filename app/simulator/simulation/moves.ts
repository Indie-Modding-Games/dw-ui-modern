import type { AnyMock, MockHost } from "@adoriona/orion-host/mock";
import type { ScreenName, SendName } from "../../src/contract/names";
import { skinOf } from "../../src/skins/skins";
import { isLanguage } from "../content/languages";
import { sceneOf } from "../scenes";
import type { Simulation } from "./simulation";

type Move = (simulation: Simulation, value: unknown) => unknown;

/** The orders of the game that lead somewhere here. The rest go to the console: this plays no rule of the game. */
const MOVES: Partial<Record<SendName, Move>> = {
  open_menu: (to) => to.change({ scene: "pause" }),
  open_partner_menu: (to, value) =>
    to.change({ scene: String(value).includes("items") ? "bag" : "status" }),
  play: (to) => to.change({ scene: "saves" }),
  continue: (to) => to.change({ scene: "saves" }),
  slots_back: (to) => to.change({ scene: "title" }),
  to_title: (to) => to.change({ scene: "title" }),
  play_without_saving: (to) => to.change({ scene: "field" }),
  choose_slot: (to) => to.change({ scene: "field" }),
  title_options: (to) => to.change({ scene: "options" }),
  ui_skin: (to, value) => to.change({ skin: skinOf(String(value)).id }),
  ui_skin_preview: (to, value) => to.change({ skin: skinOf(String(value)).id }),
  skin_picker_done: (to) => to.change({ scene: "title" }),
  language: (to, value) => {
    const language = String(value);
    return isLanguage(language) ? to.change({ language }) : undefined;
  },
};

type Handler = (args: { value?: unknown }, host: MockHost) => unknown;

const handlersOf = (mock: AnyMock) => (mock.commands ?? {}) as Record<string, Handler>;

/** The mock of the game's orders, with those that change the scene. `simulation` is there once the mocks are. */
export function moving(mock: AnyMock, simulation: () => Simulation): AnyMock {
  const handlers = handlersOf(mock);
  const moves = Object.entries(MOVES).map(([name, move]) => {
    const run: Handler = (args, host) => {
      void move(simulation(), args.value);
      return handlers[name]!(args, host);
    };
    return [name, run];
  });
  return { ...mock, commands: { ...handlers, ...Object.fromEntries(moves) } };
}

/** The host's mock: when the last screen that takes the input closes, the scene it was opened from comes back. */
export function returning(mock: AnyMock, simulation: () => Simulation): AnyMock {
  const handlers = handlersOf(mock);
  const close = (args: { screen: ScreenName }, host: MockHost) => {
    const answer = handlers.close!(args as never, host);
    const { back } = sceneOf(simulation().view.scene);
    if (back && host.get("host.top") === "") void simulation().change({ scene: back });
    return answer;
  };
  return { ...mock, commands: { ...handlers, close } };
}
