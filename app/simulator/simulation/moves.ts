import type { AnyMock, MockHost } from "@adoriona/orion-host/mock";
import type { ScreenName, SendName } from "../../src/contract/names";
import { skinOf } from "../../src/skins/skins";
import { isLanguage } from "../content/languages";
import { sceneOf } from "../scenes";
import { type BagOrder, orderBag } from "./bag";
import { randomize } from "./new-game";
import { orderShop, type ShopOrder } from "./shop";
import type { Viewer } from "./viewer";

type Move = (viewer: Viewer, value: unknown, host: MockHost) => unknown;

const inBag =
  (order: BagOrder): Move =>
  (_, value, host) =>
    orderBag(host, order, value);

const atShop =
  (order: ShopOrder): Move =>
  (to, value, host) =>
    orderShop(host, order, value) || to.change({ scene: "field" });

/** The orders of the game that lead somewhere or change something here. The rest go to the console. */
const MOVES: Partial<Record<SendName, Move>> = {
  open_menu: (to) => to.change({ scene: "pause" }),
  open_partner_menu: (to, value) =>
    to.change({ scene: String(value).includes("items") ? "bag" : "status" }),
  // The game closes the menu to do these.
  praise: (to) => to.change({ scene: "field" }),
  scold: (to) => to.change({ scene: "field" }),
  bag_move: inBag("bag_move"),
  bag_sort: inBag("bag_sort"),
  bag_use: inBag("bag_use"),
  bag_drop: inBag("bag_drop"),
  shop_next: atShop("shop_next"),
  shop_choice: atShop("shop_choice"),
  shop_cursor: atShop("shop_cursor"),
  shop_pick: atShop("shop_pick"),
  shop_amount: atShop("shop_amount"),
  shop_amount_max: atShop("shop_amount_max"),
  shop_confirm: atShop("shop_confirm"),
  shop_back: atShop("shop_back"),
  play: (to) => to.change({ scene: "saves" }),
  continue: (to) => to.change({ scene: "saves" }),
  slots_back: (to) => to.change({ scene: "title" }),
  to_title: (to) => to.change({ scene: "title" }),
  play_without_saving: (to) => to.change({ scene: "field" }),
  choose_slot: (to) => to.change({ scene: "field" }),
  new_game_mode: (to, value) => to.change({ scene: value === "folder" ? "new-game" : "field" }),
  new_game_mode_back: (to) => to.change({ scene: "title" }),
  new_game_rules: (to) => to.change({ open: ["new_game_randomizer"] }),
  new_game_rules_back: (to) => to.change({ scene: "title" }),
  new_game_randomizer: (to, value, host) => {
    if (value === "start") return to.change({ scene: "field" });
    return value === "back" ? to.change({ scene: "title" }) : randomize(host, String(value));
  },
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

/** The mock of the game's orders, with those that change the scene. `viewer` is there once the mocks are. */
export function moving(mock: AnyMock, viewer: () => Viewer): AnyMock {
  const handlers = handlersOf(mock);
  const moves = Object.entries(MOVES).map(([name, move]) => {
    const run: Handler = (args, host) => {
      const answer = handlers[name]!(args, host);
      void move(viewer(), args.value, host);
      return answer;
    };
    return [name, run];
  });
  return { ...mock, commands: { ...handlers, ...Object.fromEntries(moves) } };
}

/** The host's mock: when the last screen that takes the input closes, the scene it was opened from comes back. */
export function returning(mock: AnyMock, viewer: () => Viewer): AnyMock {
  const handlers = handlersOf(mock);
  const close = (args: { screen: ScreenName }, host: MockHost) => {
    const answer = handlers.close!(args as never, host);
    const { back } = sceneOf(viewer().view.scene);
    if (back && host.get("host.top") === "") void viewer().change({ scene: back });
    return answer;
  };
  return { ...mock, commands: { ...handlers, close } };
}
