import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { type ComponentType, useEffect } from "react";
import { Active } from "./contract/active";
import type { ScreenName } from "./contract/names";
import { Hud } from "./screens/hud/Hud";
import { PartnerMenu } from "./screens/partner/PartnerMenu";
import { PauseMenu } from "./screens/pause/PauseMenu";
import { Dialog } from "./screens/questions/Dialog";
import { NamingBox } from "./screens/talk/NamingBox";
import { StoryBox } from "./screens/talk/StoryBox";
import { TitleMenu } from "./screens/title/TitleMenu";

const SCREENS: readonly (readonly [ScreenName, ComponentType])[] = [
  ["hud", Hud],
  ["story_textbox", StoryBox],
  ["naming_box", NamingBox],
  ["main_menu", TitleMenu],
  ["partner_menu", PartnerMenu],
  ["pause_menu", PauseMenu],
  ["dialog", Dialog],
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
