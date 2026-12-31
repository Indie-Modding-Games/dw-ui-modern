import type { MockHost } from "@adoriona/orion-host/mock";
import { LINES, priceOf } from "../scenes/shop-counter";

const SHOP = "setting.shop.";
const ROW = `${SHOP}row.<n>.`;
const SLOT = "setting.bag.slot.<n>.<id>";
/** The most of an item, and of money, that the player carries. */
const MOST_ITEMS = 99;
const MOST_MONEY = 999999;
const STEP = 10;
/** The bag does not say it of what is only on the shelf. */
const KEPT = "game.item_names.poop_kit";
const CHOICES = ["buy", "sell", "leave"] as const;

type Placed = readonly { at: string; value: string | number | boolean | null }[];

interface Ware {
  name: string;
  description: string;
  species: string;
  favorite: boolean;
  /** No shop takes it. */
  kept: boolean;
}
interface Stack extends Ware {
  count: number;
}

/** A visit to a shop, from its door to its farewell. */
interface Visit {
  /** Of the last thing it published: with another one on show, the scene is another. */
  revision: number;
  stall: boolean;
  slots: number;
  stock: readonly Ware[];
  bag: Stack[];
  money: number;
  phase: string;
  trade: "buy" | "sell";
  line: string;
  /** The farewell was said, so the next word closes it. */
  leaves: boolean;
  traded: boolean;
  cursor: number;
  picked: Ware | null;
  amount: number;
}

let visit: Visit | null = null;

const ask = (host: MockHost, name: string): unknown => host.get(name as never);
const read = (host: MockHost, name: string): unknown => ask(host, `${SHOP}${name}`);

/** What a list of rows has, by row and field. */
function rowsOf(placed: Placed): Record<string, unknown>[] {
  const rows: Record<string, unknown>[] = [];
  for (const { at, value } of placed) {
    const [row = "", field = ""] = at.split(".");
    (rows[Number(row)] ??= {})[field] = value;
  }
  return rows;
}

const wareOf = (row: Record<string, unknown>): Ware => ({
  name: String(row.name),
  description: String(row.description),
  species: String(row.description_species ?? ""),
  favorite: String(row.favorite) === "true",
  kept: String(row.discardable) === "false" || row.name === KEPT,
});

const STOCKED = ["name", "description", "description_species", "favorite"];

/** The visit that the scene starts with. */
function enter(host: MockHost): Visit {
  const shown = STOCKED.flatMap((field) =>
    (ask(host, `${ROW}${field}`) as Placed).map(({ at, value }) => ({
      at: `${at}.${field}`,
      value,
    })),
  );
  const slots = rowsOf(ask(host, SLOT) as Placed);
  const phase = String(read(host, "phase"));
  return {
    revision: Number(read(host, "revision")),
    stall: phase === "list",
    slots: slots.length,
    // The recording may have more rows than the scene shows.
    stock: rowsOf(shown)
      .slice(0, Number(read(host, "rows")))
      .map(wareOf),
    bag: slots
      .filter(({ empty }) => String(empty) === "false")
      .map((slot) => ({ ...wareOf(slot), count: Number(slot.count) })),
    money: Number(read(host, "money")),
    phase,
    trade: "buy",
    line: String(read(host, "line_key")),
    leaves: false,
    traded: false,
    cursor: 0,
    picked: null,
    amount: 1,
  };
}

const stackOf = ({ bag }: Visit, { name }: Ware): Stack | undefined =>
  bag.find((stack) => stack.name === name);
const ownedOf = (here: Visit, ware: Ware): number => stackOf(here, ware)?.count ?? 0;

function rowOf(here: Visit, ware: Ware) {
  const owned = ownedOf(here, ware);
  const sells = here.trade === "sell";
  const full = priceOf(ware.name);
  const fits = owned > 0 ? owned < MOST_ITEMS : here.bag.length < here.slots;
  return {
    name: ware.name,
    price: sells ? Math.floor(full / 2) : full,
    count: sells ? owned : 0,
    owned,
    enabled: sells ? !ware.kept : full <= here.money && fits,
    favorite: ware.favorite,
    description: ware.description,
    description_species: ware.species,
  };
}

const waresOf = ({ trade, stock, bag }: Visit): readonly Ware[] => (trade === "buy" ? stock : bag);

function mostOf(here: Visit, ware: Ware): number {
  const owned = ownedOf(here, ware);
  if (here.trade === "sell") return owned;
  return Math.min(MOST_ITEMS - owned, Math.floor(here.money / priceOf(ware.name)));
}

function publish(host: MockHost, here: Visit): void {
  const set = (name: string, value: unknown) => host.set(`${SHOP}${name}` as never, value as never);
  const rows = waresOf(here).map((ware) => rowOf(here, ware));
  set("rows", rows.length);
  const fields = ["name", "price", "count", "owned", "enabled"] as const;
  for (const field of [...fields, "favorite", "description", "description_species"] as const)
    set(
      `row.<n>.${field}`,
      rows.map((row, at) => ({ at: `${at}`, value: row[field] })),
    );
  if (here.picked) {
    const { price, owned } = rowOf(here, here.picked);
    const total = Math.min(MOST_MONEY, price * here.amount);
    const after = here.trade === "buy" ? here.money - total : here.money + total;
    set("amount.name", here.picked.name);
    set("amount.price", price);
    set("amount.value", here.amount);
    set("amount.max", mostOf(here, here.picked));
    set("amount.step", STEP);
    set("amount.total", total);
    set("amount.owned", owned);
    set("amount.money_after", Math.min(MOST_MONEY, after));
  }
  set("mode", here.trade);
  set("money", here.money);
  set("described", here.phase === "description" ? here.cursor : -1);
  set("bits_shown", !here.leaves);
  set("line_key", here.phase === "choice" ? LINES.choices : here.line);
  set("phase", here.phase);
  here.revision += 1;
  set("revision", here.revision);
}

function say(here: Visit, line: string): void {
  here.phase = "talk";
  here.line = line;
}

function show(here: Visit, trade: Visit["trade"]): void {
  here.phase = "list";
  here.trade = trade;
  here.line = LINES[trade];
}

function leave(here: Visit): void {
  here.leaves = true;
  say(here, here.traded ? LINES.farewellAfterTrade : LINES.farewell);
}

function trade(here: Visit, ware: Ware): void {
  const stack = stackOf(here, ware);
  const total = rowOf(here, ware).price * here.amount;
  if (here.trade === "sell") {
    here.money = Math.min(MOST_MONEY, here.money + total);
    if (stack) stack.count -= here.amount;
    here.bag = here.bag.filter(({ count }) => count > 0);
  } else {
    here.money -= total;
    if (stack) stack.count += here.amount;
    else here.bag.push({ ...ware, count: here.amount });
  }
}

/** What the game does with each order at a shop, in the phase that takes it. Whether the visit goes on. */
const ORDERED = {
  shop_next: (here) => {
    if (here.phase !== "talk") return true;
    here.phase = "choice";
    return !here.leaves;
  },
  shop_choice: (here, value) => {
    if (here.phase !== "choice") return true;
    const choice = CHOICES[Number(value)] ?? "leave";
    if (choice === "leave") leave(here);
    else show(here, choice);
    return true;
  },
  shop_cursor: (here, value) => {
    here.cursor = Number(value);
    return true;
  },
  shop_pick: (here, value) => {
    const ware = waresOf(here)[Number(value)];
    if (here.phase !== "list" || !ware || !rowOf(here, ware).enabled) return true;
    here.phase = "amount";
    here.picked = ware;
    here.amount = 1;
    return true;
  },
  shop_amount: (here, value) => {
    if (!here.picked) return true;
    const most = Math.max(1, mostOf(here, here.picked));
    here.amount = Math.max(1, Math.min(most, here.amount + Number(value)));
    return true;
  },
  shop_amount_max: (here) => {
    if (here.picked) here.amount = mostOf(here, here.picked);
    return true;
  },
  shop_confirm: (here) => {
    if (here.phase !== "amount" || !here.picked) return true;
    trade(here, here.picked);
    here.picked = null;
    here.traded = true;
    if (here.stall) show(here, "buy");
    else say(here, LINES.thanks);
    return true;
  },
  shop_back: (here) => {
    here.picked = null;
    if (here.phase === "amount" || here.phase === "description") here.phase = "list";
    else if (here.phase === "choice") leave(here);
    else if (here.phase === "list" && here.stall) return false;
    else if (here.phase === "list") say(here, LINES.anythingElse);
    return true;
  },
} satisfies Record<string, (here: Visit, value: unknown) => boolean>;

export type ShopOrder = keyof typeof ORDERED;

/** Does it at the shop on show, and tells whether the visit goes on. Another scene starts another visit. */
export function orderShop(host: MockHost, order: ShopOrder, value: unknown): boolean {
  if (visit?.revision !== Number(read(host, "revision"))) visit = enter(host);
  const stays = ORDERED[order](visit, value);
  // The game draws nothing new for its cursor.
  if (stays && order !== "shop_cursor") publish(host, visit);
  return stays;
}
