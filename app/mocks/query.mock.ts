import type { AnyMock } from "@adoriona/orion-host/mock";
import { conform, MODULES } from "./recorded/schema";
import { recording } from "./recorded/state";

const commands = Object.entries(MODULES.query!.commands!).map(([name, { result }]) => {
  const answer = ({ args }: { args: string }) => {
    const found = recording.query[name + args] ?? null;
    return conform(result, found === null ? [] : [found]);
  };
  return [name, answer];
});

export default {
  module: "query",
  state: {},
  commands: Object.fromEntries(commands),
} satisfies AnyMock;
