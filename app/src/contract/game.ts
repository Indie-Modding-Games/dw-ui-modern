import { command, type CommandArgs, type CommandName, type StateKey } from "@adoriona/orion-host";
import { useHostEvent, useHostState } from "@adoriona/orion-react";
import { useEffect, useState } from "react";
import { useActive } from "./active";
import type {
  ActionName,
  Argument,
  Cue,
  ScreenName,
  SendName,
  SendValue,
  SettingName,
  SettingValue,
} from "./names";

const warn = (reason: unknown) => console.warn(String(reason));

/** Tells the game something. What the host refuses is a mistake of the screen, so it goes to the log. */
export function tell<Name extends CommandName>(name: Name, args: CommandArgs<Name>): void {
  command(name, args).catch(warn);
}

export function useSetting<Name extends SettingName>(name: Name): SettingValue<Name> | undefined {
  return useHostState(`setting.${name}` as StateKey) as SettingValue<Name> | undefined;
}

export function send<Name extends SendName>(name: Name, value?: SendValue<Name>): void {
  tell(`command.${name}`, { value: value ?? null } as CommandArgs<`command.${Name}`>);
}

export function act(name: ActionName, ...args: Argument[]): void {
  command(`action.${name}` as `action.${ActionName}`, { args: JSON.stringify(args) }).then(
    ({ asked, reason }) => asked || console.warn(`${name}: ${reason}`),
    warn,
  );
}

export function cue(name: Cue): void {
  tell("host.cue", { cue: name });
}

export function openScreen(screen: ScreenName, modal = true): void {
  tell("host.open", { screen, modal });
}

export function closeScreen(screen: ScreenName): void {
  tell("host.close", { screen });
}

/** A menu step, while the screen around takes the input. */
export function useStep(listener: (step: string) => void): void {
  const active = useActive();
  useHostEvent("host.step", ({ step }) => {
    if (active) listener(step);
  });
}

/** The name of the key or button of an action, on the device in use. */
export function usePrompt(action: string): string {
  const device = useHostState("host.device");
  const [label, setLabel] = useState("");
  useEffect(() => {
    let left = false;
    void command("host.prompt", { action }).then((prompt) => {
      if (!left) setLabel(prompt.label);
    });
    return () => {
      left = true;
    };
  }, [action, device]);
  return label;
}
