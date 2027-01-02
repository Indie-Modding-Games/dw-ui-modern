import type { TextValues } from "../../../../contract/text";
import type { Cell } from "./use-chart";

const TEXT = "pause_menu.evoreq.";
export const UNKNOWN = `${TEXT}unknown`;
export const SPECIAL = `${TEXT}special`;
/** What has to hold before anything else counts. */
export const GATE = `${TEXT}gate`;
/** The partner's next form, when the player has not discovered it. */
const UNDISCOVERED = -2;
const MOST_ENTRIES = 13;
const MOST_ROWS = 15;
/** A form of the first level always evolves, and from the third on a draw can choose. */
const FIRST_LEVEL = 1;
const LAST_SURE_LEVEL = 2;

const GROUPS = new Set(["care", "weight", "stats", "bonus", "gate"]);
const STATS = new Set(["hp", "mp", "off", "def", "spd", "brn"]);
const RANGED = new Set(["care", "weight"]);

export interface Words {
  key: string;
  values?: TextValues;
  /** The key of the name that goes in it. */
  name?: string;
  /** As it is, after the words. */
  after?: string;
}

export interface Row {
  look: "title" | "group" | "item" | "plain";
  words: Words;
  value?: Words;
  /** Whether the partner meets it, on its own tree. */
  met?: boolean;
}

/** What the game says of the partner's next evolution. */
export interface Outlook {
  species: number;
  timer: number;
  due: boolean;
  next: number;
  fallback: number;
  fallbackHours: number;
}

export interface Score {
  points: number;
  /** The points that are enough. */
  pass: number;
  groups: number;
  passes: boolean;
  rows: readonly { value: string; met: boolean }[];
}

export interface Requirements {
  rows: readonly Row[];
  score?: Score;
  next?: Words;
}

const numbersOf = (text: string): number[] => (text.match(/-?\d+/g) ?? []).map(Number);
const partsOf = (text: string): string[] => text.split("|").filter((part) => part !== "");

export function outlookOf(text: string): Outlook | undefined {
  const [species = -1, timer = 0, , due, next = -1, fallback = -1, fallbackHours] = numbersOf(text);
  if (fallbackHours === undefined) return undefined;
  return { species, timer, due: due === 1, next, fallback, fallbackHours };
}

export function scoreOf(text: string): Score | undefined {
  const [head, ...rows] = partsOf(text);
  if (head === undefined) return undefined;
  const [points = 0, pass = 1, groups = 0] = numbersOf(head);
  return {
    points,
    pass,
    groups,
    passes: points >= pass,
    rows: rows.map((row) => {
      const [, value = "", met] = /^(.*?):(\d)$/.exec(row) ?? [];
      return { value, met: met === "1" };
    }),
  };
}

const plain = (key: string): Words => ({ key: TEXT + key });
const raw = (text: string): Words => ({ key: "", after: text });

function groupRow(key: string, range: string, value: string, met: boolean | undefined): Row {
  if (RANGED.has(key)) {
    return { look: "group", words: { ...plain(key), after: ` ${range}` }, value: raw(value), met };
  }
  if (key === "stats" && range === "top") {
    const top = value === "" ? undefined : plain(`stat.${value}`);
    return { look: "group", words: plain("stats_top"), value: top, met };
  }
  return { look: "group", words: plain(key), met };
}

function entryRow(entry: string, nameOf: (species: number) => string, score?: Score, at = 0): Row {
  const [key = "", range = ""] = entry.split(":");
  const own = score?.rows[at];
  const met = score && own?.met === true;
  const value = own?.value ?? "";
  if (key === "special") return { look: "plain", words: plain(key) };
  if (GROUPS.has(key)) return groupRow(key, range, value, met);
  if (key === "from") {
    return { look: "item", words: { ...plain(key), name: nameOf(Number(range)) }, met };
  }
  const words = plain(STATS.has(key) ? `stat.${key}` : key);
  const after = range === "" ? "" : ` ${range}`;
  return { look: "item", words: { ...words, after }, value: raw(value), met };
}

function hoursRow(total: number, outlook: Outlook | undefined): Row {
  const words = plain("time");
  if (!outlook) {
    return { look: "plain", words, value: { ...plain("hours"), values: { hours: total } } };
  }
  const value = { ...plain("hours_of"), values: { hours: outlook.timer, total } };
  return { look: "plain", words, value, met: outlook.due };
}

function fallbackRow({ timer, fallbackHours }: Outlook): Row {
  return {
    look: "plain",
    words: plain("fallback"),
    value: { ...plain("hours_of"), values: { hours: timer, total: fallbackHours } },
    met: timer >= fallbackHours,
  };
}

export interface Asked {
  target: Cell;
  source: Cell;
  /** The forms of the tree the source can become. */
  targets: readonly Cell[];
  cells: readonly Cell[];
  requirement: string;
  /** The hours each level checks from, from the first level. */
  hours: string;
  random: boolean;
  /** For the partner's own tree. */
  outlook?: Outlook;
  score?: Score;
}

/** What the partner's next check would pick. */
function nextOf(asked: Asked, nameOf: (species: number) => string): Words | undefined {
  const { outlook, target, targets, source, random, score } = asked;
  if (!outlook) return undefined;
  const { next } = outlook;
  if (next !== -1 && random && source.level > LAST_SURE_LEVEL && score?.passes) {
    return plain("next_random");
  }
  if (next === target.species) return plain("next");
  const isHere = targets.some(({ species }) => species === next);
  if (next === UNDISCOVERED || (next >= 0 && !isHere)) {
    return { ...plain("next_other"), name: nameOf(next) };
  }
  return undefined;
}

/** What a form asks of the one it comes from; nothing of a form not discovered yet. */
export function requirementsOf(asked: Asked): Requirements {
  const { target, source, cells, outlook, score } = asked;
  const nameOf = (species: number) =>
    cells.find((cell) => cell.species === species && cell.raised)?.name ?? UNKNOWN;
  const known = target.raised;
  const always = known && source.level === FIRST_LEVEL;
  const listed = partsOf(asked.requirement);
  const entries = !known || always ? [] : listed.length === 0 ? ["special:"] : listed;

  const rows: Row[] = [{ look: "title", words: { key: nameOf(target.species) } }];
  if (always) rows.push({ look: "plain", words: plain("always") });
  const shown = entries.slice(0, MOST_ENTRIES);
  rows.push(...shown.map((entry, at) => entryRow(entry, nameOf, score, at)));
  const hours = known ? numbersOf(asked.hours)[source.level - 1] : undefined;
  if (hours !== undefined) rows.push(hoursRow(hours, outlook));
  if (outlook?.fallback === target.species) rows.push(fallbackRow(outlook));

  const scored = known && !always && entries[0] !== "special:";
  return {
    rows: rows.slice(0, MOST_ROWS),
    score: scored ? score : undefined,
    next: nextOf(asked, nameOf),
  };
}
