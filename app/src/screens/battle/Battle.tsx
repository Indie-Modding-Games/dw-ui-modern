import { useQuery } from "../../contract/query";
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
import { AllyCard, EnemyCard, PartnerCard } from "./FighterCard";
import { Charge, Finisher } from "./Finisher";
import { FolderNotice, FolderPanel } from "./FolderPanel";
import { Opening } from "./Opening";
import { OrderBar } from "./OrderBar";
import { OverFighters, OwnerMarks, Shout } from "./OverFighters";
import { STATE_EVENTS, useOrders } from "./use-orders";

const MOST_SECONDS = 99;
const COMPACT_FROM = 3;

function Revive({ seconds }: { seconds: number }) {
  return <div className="fight-revive">{useText("battle.revive_countdown", { seconds })}</div>;
}

function SpeedPlate() {
  return <div className="fight-speed">{useText("battle.fast")}</div>;
}

function Commands({ led, opening }: { led: boolean; opening: boolean }) {
  const orders = useOrders();
  if (led) return <OrderBar orders={orders} opening={opening} />;
  return (
    <Across>
      <CommandStrip orders={orders} />
    </Across>
  );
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

/** The panels of the fight; `opening` is while the banner shows. */
function Fight({ opening }: { opening: boolean }) {
  const state = useQuery("battle.state", STATE_EVENTS);
  const [partner, ...enemies] = useQuery("battle.fighters") ?? [];
  const allies = useQuery("battle.allies") ?? [];
  const folder = useQuery("battle.folder");
  const veiled = useQuery("battle.intro")?.step === "anger" && opening;
  const commands = useQuery("battle.commands");
  if (!state || !folder || !commands) return null;
  const canTarget = commands.some(
    ({ command, available }) => command === CHANGE_TARGET && available,
  );
  const led = folder.active;
  const bagOpen = state.bag.open;
  // A partner that fights alone takes no orders and no items, so neither they nor their keys show.
  const alone = commands.length === 0 && !state.bag.available && !state.helper;
  return (
    <SafeArea opacity={veiled ? 0 : 1}>
      {!alone && <Commands led={led} opening={opening} />}
      {state.revive_seconds !== null && (
        <Across>
          <Revive seconds={state.revive_seconds} />
        </Across>
      )}
      <div className="fight-enemies">
        {enemies.map((enemy) => (
          <EnemyCard key={enemy.id} of={enemy} led={led} />
        ))}
      </div>
      <div className="fight-partner">
        {partner && <PartnerCard of={partner} />}
        <Finisher able={partner !== undefined && !partner.fainted && partner.hp > 0} />
      </div>
      <div className={`fight-allies ${bagOpen ? "by-bag" : ""}`}>
        {allies.map((ally) => (
          <AllyCard key={ally.id} of={ally} compact={allies.length >= COMPACT_FROM} />
        ))}
      </div>
      <Middle>
        <Charge />
        {state.match_seconds !== null && (
          <div className="fight-clock">
            {Math.min(MOST_SECONDS, Math.floor(state.match_seconds))}
          </div>
        )}
      </Middle>
      <BattleWeather led={led} />
      {led && !bagOpen && (
        <>
          <FolderNotice folder={folder} />
          <FolderPanel folder={folder} />
        </>
      )}
      {state.fast && <SpeedPlate />}
      {!alone && <Hints helper={state.helper} canTarget={canTarget} />}
    </SafeArea>
  );
}

export function Battle() {
  const state = useQuery("battle.state", STATE_EVENTS);
  if (!state) return null;
  const { phase } = state;
  const opening = phase === "intro";
  return (
    <div className="battle">
      <OwnerMarks />
      <Shout />
      {(phase === "fight" || opening) && <Fight opening={opening} />}
      <OverFighters />
      {opening && <Opening />}
      {phase === "end" && (
        <SafeArea centred>
          <BattleEnd frame={state.frame_seconds} />
        </SafeArea>
      )}
    </div>
  );
}
