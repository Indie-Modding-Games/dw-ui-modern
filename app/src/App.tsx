import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { type ComponentType, useEffect } from "react";
import type { ScreenName } from "./contract/names";
import { Ground } from "./parts/Ground";
import { Hud, HUD_BUTTONS } from "./screens/hud/Hud";
import { PauseMenu } from "./screens/pause/PauseMenu";
import { TitleMenu } from "./screens/title/TitleMenu";

export interface ScreenProps {
  /** Whether the screen is the one that takes the input. */
  active: boolean;
}

const SCREENS: readonly (readonly [ScreenName, ComponentType<ScreenProps>])[] = [
  ["hud", Hud],
  ["main_menu", TitleMenu],
  ["pause_menu", PauseMenu],
];

function Screen({ name, of: Shown }: { name: ScreenName; of: ComponentType<ScreenProps> }) {
  const open = useHostState(`screen.${name}`)?.open;
  const active = useHostState("host.top") === name;
  return open ? <Shown active={active} /> : null;
}

export function App() {
  useEffect(() => {
    void command("host.reach", { classes: [...HUD_BUTTONS] });
    void command("host.ready", { screens: SCREENS.map(([name]) => name) });
  }, []);
  return (
    <>
      <Ground />
      {SCREENS.map(([name, screen]) => (
        <Screen key={name} name={name} of={screen} />
      ))}
    </>
  );
}
