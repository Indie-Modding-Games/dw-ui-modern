import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useWindow } from "../../contract/safe-area";
import { useText } from "../../contract/text";
import { Prompt, useSameControl } from "../../parts/Prompt";
import { HintKey, useDrawnWhole } from "../../parts/HintKey";
import { Across, Middle, SafeArea } from "../../parts/SafeArea";
import "../../styles/battle.css";
import "../../styles/battle-end.css";
import "../../styles/battle-folder.css";
import { BattleEnd } from "./BattleEnd";
import { BattleWeather } from "./BattleWeather";
import { CHANGE_TARGET } from "./commands";
import { CommandStrip } from "./CommandStrip";
import { Clock } from "./Clock";
import { DeathCountdown } from "./DeathCountdown";
import { AllyCard, EnemyCard, PartnerBars } from "./FighterCard";
import { Charge, Finisher } from "./Finisher";
import { FolderNotice, FolderPanel } from "./FolderPanel";
import { Opening } from "./Opening";
import { OrderBar } from "./OrderBar";
import { type Hint, useHintsWidth } from "./hint-room";
import { shownEnemies } from "./hud-boxes";
import { OverFighters, OwnerMarks, Shout } from "./OverFighters";
import { STATE_EVENTS, useOrders } from "./use-orders";
import { type PerSkin, useSkin } from "../../skins/use-skin";

const COMPACT_FROM = 3;

function Revive({ seconds }: { seconds: number }) {
  return <div className="fight-revive">{useText("battle.revive_countdown", { seconds })}</div>;
}

function SpeedPlate() {
  return <div className="fight-speed">{useText("battle.fast")}</div>;
}

/** The keys along the orders; a stick, which gives both, shows once. */
function ChooseHint() {
  const once = useSameControl("nav_left", "nav_right");
  return (
    <div className="prompt">
      {(once ? ["nav_left"] : ["nav_left", "nav_right"]).map((way) => (
        <HintKey key={way} action={way} />
      ))}
      <span>{useText("battle.prompt.choose")}</span>
    </div>
  );
}

/** The hints of a battle, as far as their width goes. */
function hintsOf(helper: boolean, canTarget: boolean): Hint[] {
  const bag = { actions: ["menu"], text: "battle.prompt.bag" };
  if (helper) return [bag, { actions: ["extra"], text: "battle.prompt.cheer" }];
  const target = { actions: ["battle_target"], text: "battle.folder.target" };
  return [
    { actions: ["nav_left", "nav_right"], text: "battle.prompt.choose" },
    { actions: ["confirm"], text: "battle.prompt.command" },
    ...(canTarget ? [target] : []),
    bag,
  ];
}

function Hints({ helper, canTarget }: { helper: boolean; canTarget: boolean }) {
  const drawn = useDrawnWhole("nav_left");
  return (
    <div className={`fight-prompts ${drawn && !helper ? "with-art" : ""}`}>
      {!helper && (
        <div className="fight-prompts-orders">
          <ChooseHint />
          <Prompt action="confirm" text="battle.prompt.command" />
          {canTarget && <Prompt action="battle_target" text="battle.folder.target" />}
        </div>
      )}
      <div className="fight-prompts-others">
        <Prompt action="menu" text="battle.prompt.bag" />
        {helper && <Prompt action="extra" text="battle.prompt.cheer" />}
      </div>
    </div>
  );
}

/** What is left of a battle while the fight's screen stays. */
const AFTER: PerSkin<readonly string[]> = { pixel: ["victory", "end", "closing"], astra: [] };

interface FightProps {
  state: Answer<"battle.state">;
  folder: Answer<"battle.folder">;
}

/** The fight's own screen; after the last blow only the orders, what the partner has left and the clock. */
function Fight({ state, folder }: FightProps) {
  const [partner, ...enemies] = useQuery("battle.fighters") ?? [];
  const allies = useQuery("battle.allies") ?? [];
  const strip = useQuery("battle.strip", ["battle.strip_moved"]);
  const fallen = useQuery("battle.death_countdown", ["battle.overlays"]);
  const intro = useQuery("battle.intro");
  const orders = useOrders();
  const canTarget = orders.commands.some(
    ({ command, available }) => command === CHANGE_TARGET && available,
  );
  // A partner that fights alone takes no orders and no items, so neither they nor their keys show.
  const alone = orders.commands.length === 0 && !state.bag.available && !state.helper;
  const hints = useHintsWidth(alone ? [] : hintsOf(state.helper, canTarget));
  const height = useWindow()?.height ?? Infinity;
  const { phase } = state;
  const opening = phase === "intro";
  const after = !opening && phase !== "fight";
  const veiled = opening && intro?.step === "anger";
  const led = folder.active;
  const bagOpen = state.bag.open;
  const fighting = !after;
  const able = partner !== undefined && !partner.fainted && partner.hp > 0;
  return (
    <SafeArea opacity={veiled ? 0 : 1}>
      {!alone &&
        (led ? (
          <OrderBar orders={orders} opening={opening} />
        ) : (
          <CommandStrip orders={orders} still={opening || after} />
        ))}
      <div className="fight-partner">
        {partner && <PartnerBars of={partner} slide={strip ?? null} />}
        {fighting && <Finisher able={able} onGive={orders.finish} />}
      </div>
      <Middle>
        {fighting && <Charge />}
        {state.match_seconds !== null && <Clock seconds={state.match_seconds} />}
      </Middle>
      {fighting && (
        <>
          {state.revive_seconds !== null && !fallen && (
            <Across>
              <Revive seconds={state.revive_seconds} />
            </Across>
          )}
          {led && (
            <div className="fight-enemies">
              {shownEnemies(enemies, height).map((enemy) => (
                <EnemyCard key={enemy.id} of={enemy} />
              ))}
            </div>
          )}
          {!opening && (
            <div className={`fight-allies ${bagOpen ? "by-bag" : ""}`}>
              {allies.map((ally) => (
                <AllyCard key={ally.id} of={ally} compact={allies.length >= COMPACT_FROM} />
              ))}
            </div>
          )}
          <BattleWeather led={led} hints={hints} />
          {led && !bagOpen && (
            <>
              <FolderNotice folder={folder} />
              <FolderPanel folder={folder} />
            </>
          )}
          {state.fast && <SpeedPlate />}
          {!alone && <Hints helper={state.helper} canTarget={canTarget} />}
        </>
      )}
    </SafeArea>
  );
}

export function Battle() {
  const state = useQuery("battle.state", STATE_EVENTS);
  const folder = useQuery("battle.folder");
  const commands = useQuery("battle.commands");
  const after = useSkin(AFTER);
  if (!state) return null;
  const { phase } = state;
  const opening = phase === "intro";
  const stays = !folder?.active && after.includes(phase);
  const seen = opening || phase === "fight" || stays;
  return (
    <div className="battle">
      <OwnerMarks />
      <Shout />
      {seen && folder && commands && <Fight state={state} folder={folder} />}
      <OverFighters />
      <DeathCountdown />
      {opening && <Opening />}
      {phase === "end" && (
        <SafeArea centred>
          <BattleEnd frame={state.frame_seconds} />
        </SafeArea>
      )}
    </div>
  );
}
