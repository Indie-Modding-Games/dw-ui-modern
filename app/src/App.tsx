import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { type ComponentType, useEffect } from "react";
import { Active } from "./contract/active";
import type { ScreenName } from "./contract/names";
import { Hud } from "./screens/hud/Hud";
import { PauseMenu } from "./screens/pause/PauseMenu";
import { TitleMenu } from "./screens/title/TitleMenu";

const SCREENS: readonly (readonly [ScreenName, ComponentType])[] = [
  ["hud", Hud],
  ["main_menu", TitleMenu],
  ["pause_menu", PauseMenu],
];

function Screen({ name, of: Shown }: { name: ScreenName; of: ComponentType }) {
  const open = useHostState(`screen.${name}`)?.open;
  const active = useHostState("host.top") === name;
  return open ? (
    <Active value={active}>
      <Shown />
    </Active>
  ) : null;
}

export function App() {
  useEffect(() => {
    void command("host.ready", { screens: SCREENS.map(([name]) => name) });
  }, []);
  return (
    <>
      {SCREENS.map(([name, screen]) => (
        <Screen key={name} name={name} of={screen} />
      ))}
    </>
  );
}
