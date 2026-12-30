import { useHostState } from "@adoriona/orion-react";
import { type ComponentType, type ReactNode, useEffect } from "react";
import { Active } from "./contract/active";
import { useCovered } from "./contract/covered";
import { tell } from "./contract/game";
import type { ScreenName } from "./contract/names";
import { needOf } from "./contract/needs";
import { Fitted } from "./parts/Fitted";
import { lettersOf } from "./parts/letters";
import { SafeArea } from "./parts/SafeArea";
import { useKeptFocus } from "./parts/use-kept-focus";
import { EarlyPictures } from "./screens/EarlyPictures";
import { DiscardMenu } from "./screens/bag/DiscardMenu";
import { Calendar } from "./screens/calendar/Calendar";
import { Notebook } from "./screens/notebook/Notebook.tsx";
import { CareAchievements } from "./screens/care/CareAchievements";
import { CareHud } from "./screens/care/CareHud";
import { CareMenu } from "./screens/care/CareMenu";
import { Hud } from "./screens/hud/Hud";
import { ModeList } from "./screens/newgame/ModeList";
import { Randomizer } from "./screens/newgame/Randomizer";
import { RuleList } from "./screens/newgame/RuleList";
import { DevMenu } from "./screens/dev/DevMenu";
import { DestinationChoice } from "./screens/choices/DestinationChoice";
import { EggBox } from "./screens/choices/EggBox";
import { PlayerLook } from "./screens/choices/PlayerLook";
import { BirdTransport } from "./screens/counters/BirdTransport";
import { CardShop } from "./screens/counters/CardShop";
import { ItemKeeper } from "./screens/counters/ItemKeeper";
import { Jukebox } from "./screens/counters/Jukebox";
import { MeritShop } from "./screens/counters/MeritShop";
import { TradeMenu } from "./screens/counters/TradeMenu";
import { TournamentBracket } from "./screens/arena/TournamentBracket";
import { TournamentMatch } from "./screens/arena/TournamentMatch";
import { TournamentSchedule } from "./screens/arena/TournamentSchedule";
import { Collections } from "./screens/collections/Collections";
import { Controls } from "./screens/controls/Controls";
import { CoopBattle } from "./screens/coop/CoopBattle";
import { CoopDuel } from "./screens/coop/CoopDuel";
import { CoopHud } from "./screens/coop/CoopHud";
import { CoopTrade } from "./screens/coop/CoopTrade";
import { CurlingHud } from "./screens/curling/CurlingHud";
import { GymSlots } from "./screens/gym/GymSlots";
import { GymStats } from "./screens/gym/GymStats";
import { FieldNumbers } from "./screens/hud/FieldNumbers";
import { Haggle } from "./screens/shop/Haggle";
import { FishingBait } from "./screens/fishing/FishingBait";
import { FishingHud } from "./screens/fishing/FishingHud";
import { FishingNotice } from "./screens/fishing/FishingNotice";
import { BugReport } from "./screens/notices/BugReport";
import { ScreenshotNotice } from "./screens/notices/ScreenshotNotice";
import { SoftwareNotice } from "./screens/notices/SoftwareNotice";
import { StreamNotice } from "./screens/notices/StreamNotice";
import { JobRules } from "./screens/shop/JobRules";
import { AwardNotice } from "./screens/notices/AwardNotice";
import { EvolutionNotice } from "./screens/notices/EvolutionNotice";
import { FieldItemNotice } from "./screens/notices/FieldItemNotice";
import { LivesBox } from "./screens/notices/LivesBox";
import { MoneyBox } from "./screens/notices/MoneyBox";
import { PauseBox } from "./screens/notices/PauseBox";
import { SaveIndicator } from "./screens/notices/SaveIndicator";
import { UiNotice } from "./screens/notices/UiNotice";
import { OnlineHub } from "./screens/online/OnlineHub";
import { OnlineProfile } from "./screens/online/OnlineProfile";
import { OnlineRoom } from "./screens/online/OnlineRoom";
import { OnlineRooms } from "./screens/online/OnlineRooms";
import { OnlineStatus } from "./screens/online/OnlineStatus";
import { PartnerMenu } from "./screens/partner/PartnerMenu";
import { WorldMap } from "./screens/map/WorldMap";
import { CardDuel } from "./screens/duel/CardDuel";
import { DuelHub } from "./screens/duel/DuelHub";
import { CardDeck } from "./screens/deck/CardDeck";
import { CardMarket } from "./screens/market/CardMarket";
import { PauseMenu } from "./screens/pause/PauseMenu";
import { Dialog } from "./screens/questions/Dialog";
import { SecondScreen } from "./screens/system/SecondScreen";
import { TouchLayout } from "./screens/system/TouchLayout";
import { NamingBox } from "./screens/talk/NamingBox";
import { SaveMachine } from "./screens/saves/SaveMachine";
import { Versus } from "./screens/versus/Versus";
import { Battle } from "./screens/battle/Battle";
import { SaveSlots } from "./screens/saves/SaveSlots";
import { ShopMenu } from "./screens/shop/ShopMenu";
import { SleepMenu } from "./screens/sleep/SleepMenu";
import { StoryBox } from "./screens/talk/StoryBox";
import { SkinPicker } from "./screens/title/SkinPicker";
import { TitleScreen } from "./screens/title/TitleScreen";
import { OWN_SCREENS } from "./skins/own-screens";

const SCREENS: readonly (readonly [ScreenName, ComponentType])[] = [
  ["hud", Hud],
  ["field_numbers", FieldNumbers],
  ["battle", Battle],
  ["versus", Versus],
  ["curling_hud", CurlingHud],
  ["fishing_hud", FishingHud],
  ["lives_box", LivesBox],
  ["story_textbox", StoryBox],
  ["money_box", MoneyBox],
  ["field_item_notice", FieldItemNotice],
  ["award_notice", AwardNotice],
  ["discard_menu", DiscardMenu],
  ["shop_menu", ShopMenu],
  ["shop_haggle", Haggle],
  ["shop_job_rules", JobRules],
  ["item_keeper", ItemKeeper],
  ["merit_shop", MeritShop],
  ["card_shop", CardShop],
  ["trade_menu", TradeMenu],
  ["bird_transport", BirdTransport],
  ["jukebox", Jukebox],
  ["destination_choice", DestinationChoice],
  ["egg_box", EggBox],
  ["fishing_bait", FishingBait],
  ["fishing_notice", FishingNotice],
  ["gym_stats", GymStats],
  ["gym_slots", GymSlots],
  ["tournament_schedule", TournamentSchedule],
  ["tournament_bracket", TournamentBracket],
  ["tournament_match", TournamentMatch],
  ["sleep_menu", SleepMenu],
  ["save_machine", SaveMachine],
  ["naming_box", NamingBox],
  ["main_menu", TitleScreen],
  ["skin_picker", SkinPicker],
  ["online_hub", OnlineHub],
  ["online_profile", OnlineProfile],
  ["online_rooms", OnlineRooms],
  ["online_status", OnlineStatus],
  ["online_room", OnlineRoom],
  ["save_slots", SaveSlots],
  ["new_game_mode", ModeList],
  ["new_game_rules", RuleList],
  ["new_game_randomizer", Randomizer],
  ["partner_menu", PartnerMenu],
  ["pause_menu", PauseMenu],
  ["tamer_look", PlayerLook],
  ["world_map", WorldMap],
  ["card_market", CardMarket],
  ["card_duel_hub", DuelHub],
  ["card_deck", CardDeck],
  ["card_duel", CardDuel],
  ["collections", Collections],
  ["dialog", Dialog],
  ["ds_settings", SecondScreen],
  ["dev_menu", DevMenu],
  // Over any menu, each one over those before it, as in the classic UI.
  ["pause_box", PauseBox],
  ["coop_battle", CoopBattle],
  ["care_hud", CareHud],
  ["coop_hud", CoopHud],
  ["software_notice", SoftwareNotice],
  ["coop_trade", CoopTrade],
  ["ui_notice", UiNotice],
  ["coop_duel", CoopDuel],
  ["care_menu", CareMenu],
  ["calendar", Calendar],
  ["notebook", Notebook],
  ["controls", Controls],
  ["care_achievements", CareAchievements],
  ["stream_notice", StreamNotice],
  ["evolution_notice", EvolutionNotice],
  ["save_indicator", SaveIndicator],
  ["touch_layout_editor", TouchLayout],
  ["screenshot_notice", ScreenshotNotice],
  ["bug_report", BugReport],
];

/** The menus that hide while a page of theirs is over them, so it darkens the world and not the menu. */
const MENUS: ReadonlySet<ScreenName> = new Set(["partner_menu", "pause_menu"]);

/** The screens that follow the picture, take a share of the window or change place: they keep off a cut-out by themselves. */
const ON_THE_PICTURE: ReadonlySet<ScreenName> = new Set([
  "hud",
  "field_numbers",
  "battle",
  "lives_box",
  "care_hud",
  "coop_hud",
  "world_map",
  "calendar",
  "notebook",
  "ds_settings",
  "curling_hud",
  "versus",
  "partner_menu",
  "software_notice",
  "ui_notice",
  "touch_layout_editor",
  "coop_battle",
  "coop_trade",
  "coop_duel",
]);

/** The screens at a side of the window: only a cut-out on that side moves them. */
const AT_A_SIDE: ReadonlySet<ScreenName> = new Set([
  "fishing_hud",
  "tamer_look",
  "save_indicator",
  "stream_notice",
  "screenshot_notice",
  "bug_report",
]);

/** One screen over the ones before it. Only the one that takes the input is in the mouse's way. */
function Layer({
  covers,
  active,
  children,
}: {
  covers: boolean;
  active: boolean;
  children: ReactNode;
}) {
  const covered = useCovered() && covers;
  const keptFocus = useKeptFocus();
  const language = useHostState("host.look")?.language ?? "";
  return (
    <div
      className={`layer ${lettersOf(language)} ${active ? "" : "idle"} ${covered ? "covered" : ""}`}
      {...(active ? keptFocus : {})}
    >
      {children}
    </div>
  );
}

function Screen({ name, of: Shown }: { name: ScreenName; of: ComponentType }) {
  const open = useHostState(`screen.${name}`)?.open;
  const active = useHostState("host.top", (top) => top === name);
  if (!open) return null;
  return (
    <Active value={active}>
      <Layer covers={MENUS.has(name)} active={active}>
        {ON_THE_PICTURE.has(name) ? (
          <Fitted need={needOf(name, true)} overWindow>
            <Shown />
          </Fitted>
        ) : (
          <SafeArea centred={!AT_A_SIDE.has(name)}>
            <Fitted need={needOf(name, AT_A_SIDE.has(name))}>
              <Shown />
            </Fitted>
          </SafeArea>
        )}
      </Layer>
    </Active>
  );
}

export function App() {
  useEffect(() => {
    tell("host.ready", { screens: SCREENS.map(([name]) => name) });
  }, []);
  return (
    <>
      {SCREENS.map(([name, screen]) => (
        <Screen key={name} name={name} of={OWN_SCREENS[name] ?? screen} />
      ))}
      <EarlyPictures />
    </>
  );
}
