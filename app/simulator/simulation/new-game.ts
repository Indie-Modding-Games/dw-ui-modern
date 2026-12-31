import type { MockHost } from "@adoriona/orion-host/mock";

const PAGE = "setting.new_game_randomizer.";
const CHANCES = ["original", "25", "50", "75", "100"];
const SWITCHES = ["evolutions", "starter", "enemies", "items", "drops"];
/** The letters and digits of a seed. */
const LETTERS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const SEED_LENGTH = 8;

const newSeed = (): string =>
  Array.from(
    { length: SEED_LENGTH },
    () => LETTERS[Math.floor(Math.random() * LETTERS.length)],
  ).join("");

/** Does what the page of the randomizer asks for, as the game would. It takes no letters: that is the keyboard's. */
export function randomize(host: MockHost, what: string): void {
  const get = (name: string) => host.get(`${PAGE}${name}` as never) as unknown;
  const set = (name: string, value: unknown) => host.set(`${PAGE}${name}` as never, value as never);
  const [order, name = ""] = what.split(":");
  if (order === "toggle") set(name, get(name) !== true);
  else if (order === "learn") {
    const at = CHANCES.indexOf(String(get("learn")));
    set("learn", CHANCES[(at + 1) % CHANCES.length]);
  } else if (order === "preset") {
    for (const each of SWITCHES) set(each, name === "chaos");
    set("learn", name === "chaos" ? "100" : "original");
  } else if (order === "reseed") set("seed", newSeed());
  else if (order === "edit") set("editing", true);
  else if (order === "erase" || order === "commit") set("editing", false);
  const active = get("learn") !== "original" || SWITCHES.some((each) => get(each) === true);
  set("active", active);
  set("code", `${String(get("seed"))}-${active ? "4Z" : "00"}`);
  set("revision", Number(get("revision") ?? 0) + 1);
}
