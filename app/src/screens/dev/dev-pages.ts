import type { SendName } from "../../contract/names";
import type { Option } from "../pause/options";

export interface DevLabel {
  /** The key of the text, or the text itself when it has none. */
  key?: string;
  plain?: string;
  values?: Record<string, number>;
  /** Whether it is on, for a switch. */
  on?: boolean;
  /** The text around the name of one of several with the same name. */
  form?: string;
  number?: number;
  /** The option it names, with its value. */
  option?: Option;
}

export type DevAction =
  | { page: DevPage }
  | { toggle: "dev_tools" | "free_exploration" }
  | { change: Option }
  | { reset: readonly Option[] }
  | { leave: SendName }
  | { run: readonly string[]; done?: string };

export interface DevEntry {
  label: DevLabel;
  action: DevAction;
}

export type DevList = "items" | "species" | "maps";
/** The pages whose entries the game lists, as many pages long as they need. */
export type DevPaged = DevList | "options";
export type DevPage = "main" | "settings" | "money" | "clock" | "stats" | "care" | DevPaged;

const PARTNER_STATS = ["offense", "defense", "speed", "brains"];
const MONEY = [1000, 10000, 99999];
const CLOCK_SPEEDS = [1, 2, 4, 8, 16];
const STATS = [
  { value: 100, life: 1000 },
  { value: 500, life: 5000 },
  { value: 999, life: 9999 },
];

const opens = (key: string, page: DevPage): DevEntry => ({ label: { key }, action: { page } });
const runs = (key: string, ...run: string[]): DevEntry => ({ label: { key }, action: { run } });
const statLines = (value: number, life: number) => [
  ...PARTNER_STATS.map((stat) => `partner_set("${stat} ${value}")`),
  `partner_set("hp ${life}")`,
  `partner_set("mp ${life}")`,
];

export const TITLES: Record<DevPage, string> = {
  main: "dev_menu.title",
  settings: "dev_menu.settings",
  options: "dev_menu.options",
  money: "dev_menu.money",
  clock: "dev_menu.clock",
  stats: "dev_menu.stats",
  care: "dev_menu.care",
  items: "dev_menu.items",
  species: "dev_menu.evolve",
  maps: "dev_menu.warp",
};

export const ENTRIES: Record<Exclude<DevPage, DevPaged>, readonly DevEntry[]> = {
  main: [
    opens("dev_menu.settings", "settings"),
    opens("dev_menu.items", "items"),
    opens("dev_menu.money", "money"),
    opens("dev_menu.clock", "clock"),
    opens("dev_menu.stats", "stats"),
    opens("dev_menu.care", "care"),
    opens("dev_menu.evolve", "species"),
    {
      label: { key: "dev_menu.techniques" },
      action: { run: ['learn_all("")'], done: "dev_menu.techniques_done" },
    },
    opens("dev_menu.warp", "maps"),
    { label: { key: "dev_menu.save" }, action: { leave: "quick_save" } },
  ],
  settings: [
    { label: { key: "dev_menu.dev_tools" }, action: { toggle: "dev_tools" } },
    { label: { key: "dev_menu.exploration" }, action: { toggle: "free_exploration" } },
    opens("dev_menu.options", "options"),
  ],
  money: MONEY.map((bits) => ({
    label: { key: "dev_menu.money_set", values: { bits } },
    action: { run: [`story_set("money ${bits}")`] },
  })),
  clock: CLOCK_SPEEDS.map((speed) => ({
    label: { key: "dev_menu.clock_speed", values: { speed } },
    action: { run: [`clock_speed("${speed}")`] },
  })),
  stats: STATS.map(({ value, life }) => ({
    label: { key: "dev_menu.stats_set", values: { value, life } },
    action: { run: statLines(value, life) },
  })),
  care: [
    runs("dev_menu.happiness_full", 'partner_set("happiness 100")'),
    runs("dev_menu.discipline_full", 'partner_set("discipline 100")'),
    runs("dev_menu.rested", 'partner_set("tiredness 0")'),
    runs("dev_menu.no_mistakes", 'partner_set("care 0")'),
    runs("dev_menu.sleep", 'sleep("")'),
    runs("dev_menu.toilet", 'toilet("")'),
  ],
};

/** What choosing something of a list runs. */
export const LIST_LINES: Record<DevList, (id: string, amount: number) => string> = {
  items: (id, amount) => `give_item("${id} ${amount}")`,
  species: (id) => `evolve("${id}")`,
  maps: (id) => `warp("${id}")`,
};

export const isList = (page: DevPage): page is DevList => page in LIST_LINES;
export const isPaged = (page: DevPage): page is DevPaged => isList(page) || page === "options";

/** The page that going back shows, for those that the first one does not open. */
export const PARENTS: Partial<Record<DevPage, DevPage>> = { options: "settings" };
