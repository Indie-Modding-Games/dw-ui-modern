import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { type ComponentType, useEffect } from "react";
import { Active } from "./contract/active";
import type { ScreenName } from "./contract/names";
import { DiscardMenu } from "./screens/bag/DiscardMenu";
import { CareHud } from "./screens/care/CareHud";
import { CareMenu } from "./screens/care/CareMenu";
import { Hud } from "./screens/hud/Hud";
import { ModeList } from "./screens/newgame/ModeList";
import { Randomizer } from "./screens/newgame/Randomizer";
import { RuleList } from "./screens/newgame/RuleList";
import { AwardNotice } from "./screens/notices/AwardNotice";
import { EvolutionNotice } from "./screens/notices/EvolutionNotice";
import { FieldItemNotice } from "./screens/notices/FieldItemNotice";
import { LivesBox } from "./screens/notices/LivesBox";
import { MoneyBox } from "./screens/notices/MoneyBox";
import { PauseBox } from "./screens/notices/PauseBox";
import { SaveIndicator } from "./screens/notices/SaveIndicator";
import { UiNotice } from "./screens/notices/UiNotice";
import { PartnerMenu } from "./screens/partner/PartnerMenu";
import { PauseMenu } from "./screens/pause/PauseMenu";
import { Dialog } from "./screens/questions/Dialog";
import { NamingBox } from "./screens/talk/NamingBox";
import { SaveMachine } from "./screens/saves/SaveMachine";
import { SaveSlots } from "./screens/saves/SaveSlots";
import { ShopMenu } from "./screens/shop/ShopMenu";
import { SleepMenu } from "./screens/sleep/SleepMenu";
import { StoryBox } from "./screens/talk/StoryBox";
import { TitleMenu } from "./screens/title/TitleMenu";

const SCREENS: readonly (readonly [ScreenName, ComponentType])[] = [
  ["hud", Hud],
  ["evolution_notice", EvolutionNotice],
  ["lives_box", LivesBox],
  ["story_textbox", StoryBox],
  ["money_box", MoneyBox],
  ["field_item_notice", FieldItemNotice],
  ["award_notice", AwardNotice],
  ["discard_menu", DiscardMenu],
  ["shop_menu", ShopMenu],
  ["care_menu", CareMenu],
  ["sleep_menu", SleepMenu],
  ["save_machine", SaveMachine],
  ["pause_box", PauseBox],
  ["naming_box", NamingBox],
  ["main_menu", TitleMenu],
  ["save_slots", SaveSlots],
  ["new_game_mode", ModeList],
  ["new_game_rules", RuleList],
  ["new_game_randomizer", Randomizer],
  ["partner_menu", PartnerMenu],
  ["pause_menu", PauseMenu],
  ["dialog", Dialog],
  ["care_hud", CareHud],
  ["ui_notice", UiNotice],
  ["save_indicator", SaveIndicator],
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
