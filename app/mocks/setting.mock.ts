import type { AnyMock } from "@adoriona/orion-host/mock";
import { conform, MODULES, type Type } from "./recorded/schema";
import { recording } from "./recorded/state";

const PLACE = /<\w+>/g;

/** The names with a place in them (`hud.meter.<n>.value`) are one list. */
type Entries = readonly (readonly [name: string, value: unknown])[];

const familyOf = (name: string): string => name.slice(0, name.indexOf("."));

/** What the recording has, by the first part of its names, so that a list looks only among its own. */
function families(): ReadonlyMap<string, Entries> {
  const found = new Map<string, [string, unknown][]>();
  for (const entry of Object.entries(recording.setting)) {
    const family = familyOf(entry[0]);
    if (!found.has(family)) found.set(family, []);
    found.get(family)!.push(entry);
  }
  return found;
}

function valueOf(name: string, type: Type, published: ReadonlyMap<string, Entries>): unknown {
  if (!name.includes("<")) return conform(type, recording.setting[name]);
  const literal = name.split(PLACE).map((part) => part.replaceAll(".", "\\."));
  const pattern = new RegExp(`^${literal.join("([^.]+)")}$`);
  const rows = (published.get(familyOf(name)) ?? []).flatMap(([key, value]) => {
    const places = pattern.exec(key);
    return places ? [{ at: places.slice(1).join("."), value }] : [];
  });
  return conform(type, rows);
}

/** All that the game publishes in the recording, with what it leaves out as empty. */
export function settings(): Record<string, unknown> {
  const published = families();
  return Object.fromEntries(
    Object.entries(MODULES.setting!.state!).map(([name, type]) => [
      name,
      valueOf(name, type, published),
    ]),
  );
}

/** The game counts the presses of this button for the menu of the partner. */
const PRESSES = "setting.partner_menu.extra_presses";
const EXTRA = "q";

export default {
  module: "setting",
  state: settings(),
  start: (host) => {
    addEventListener("keydown", ({ key }) => {
      if (key === EXTRA) host.set(PRESSES, Number(host.get(PRESSES) ?? 0) + 1);
    });
  },
} satisfies AnyMock;
