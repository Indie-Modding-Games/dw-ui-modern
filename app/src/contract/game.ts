import {
  command,
  type CommandArgs,
  type CommandName,
  reuse,
  type StateKey,
} from "@adoriona/orion-host";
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

/** The wheel, or a finger that drags, where nothing scrolls by itself: one turn a call. */
export function useWheel(listener: (down: boolean) => void): void {
  const active = useActive();
  useHostEvent("host.wheel", ({ down }) => {
    if (active) listener(down);
  });
}

export interface Control {
  label: string;
  /** What is drawn on it: a short name in capitals, or a sign such as `@left`. */
  symbol: string;
  kind: string;
  /** How its family marks a face button: `letters`, `shapes` or `positions`. */
  face: string;
  /** Whether it is a button of the touch controls. */
  touch: boolean;
  /** Where a face button is among the four, as `south`. */
  position: string;
}

const NO_CONTROL: Control = {
  label: "",
  symbol: "",
  kind: "none",
  face: "letters",
  touch: false,
  position: "",
};
const NO_CONTROLS: readonly Control[] = [];

/** The keys or buttons of some actions, on the device in use. */
export function useControls(actions: readonly string[]): readonly Control[] {
  const device = useHostState("host.device");
  const revision = useHostState("host.controls");
  const [controls, setControls] = useState(NO_CONTROLS);
  useEffect(() => {
    let left = false;
    void Promise.all(actions.map((action) => command("host.prompt", { action }))).then((named) => {
      if (!left) setControls((shown) => reuse(shown, named));
    });
    return () => {
      left = true;
    };
  }, [actions.join(), device, revision]);
  return controls;
}

export const useControl = (action: string): Control => useControls([action])[0] ?? NO_CONTROL;

/** The name of the key or button of an action, on the device in use. */
export const usePrompt = (action: string): string => useControl(action).label;
