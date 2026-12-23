import type { AnyMock } from "@adoriona/orion-host/mock";
import { conform, MODULES, type Type } from "./recorded/schema";
import { recording } from "./recorded/state";

const PLACE = /<\w+>/g;

/** The names with a place in them (`hud.meter.<n>.value`) are one list. */
function valueOf(name: string, type: Type): unknown {
  if (!name.includes("<")) return conform(type, recording.setting[name]);
  const literal = name.split(PLACE).map((part) => part.replaceAll(".", "\\."));
  const pattern = new RegExp(`^${literal.join("([^.]+)")}$`);
  const rows = Object.entries(recording.setting).flatMap(([key, value]) => {
    const places = pattern.exec(key);
    return places ? [{ at: places.slice(1).join("."), value }] : [];
  });
  return conform(type, rows);
}

export default {
  module: "setting",
  state: Object.fromEntries(
    Object.entries(MODULES.setting!.state!).map(([name, type]) => [name, valueOf(name, type)]),
  ),
} satisfies AnyMock;
