import type { AnyMock, MockHost } from "@adoriona/orion-host/mock";
import { runLine } from "./dev-menu";
import { conform, MODULES } from "./schema";

/** Commands of the game: they go to the console, and one named as a setting changes it. */
export function logged(module: string): AnyMock {
  const settings = MODULES.setting!.state!;
  const commands = Object.entries(MODULES[module]!.commands!).map(([name, { result }]) => {
    const run = (args: { value?: unknown }, host: MockHost) => {
      console.log(module, name, JSON.stringify(args));
      if (module === "command" && name in settings) {
        host.set(`setting.${name}` as never, (args.value ?? null) as never);
      }
      if (name === "dev_menu_run") runLine(String(args.value), host);
      return conform(result, null);
    };
    return [name, run];
  });
  return { module, state: {}, commands: Object.fromEntries(commands) };
}
