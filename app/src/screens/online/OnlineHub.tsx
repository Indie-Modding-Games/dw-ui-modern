import { act, closeScreen, openScreen, send, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { OnlineIcon } from "./OnlineIcon";
import { Scrim } from "../../parts/Scrim";
import "../../styles/online.css";

const leaveFor = (go: () => void) => () => {
  closeScreen("online_hub");
  go();
};
const leave = leaveFor(() => act("online.close"));

const WAYS = [
  { id: "versus", icon: "swords", choose: leaveFor(() => send("versus")) },
  { id: "rooms", icon: "tree", choose: leaveFor(() => openScreen("online_rooms")) },
  { id: "profile", icon: "egg", choose: leaveFor(() => openScreen("online_profile")) },
] as const;

function PlayerCard() {
  const profile = useQuery("online.profile");
  const playingAs = useText("online.hub.playing_as");
  const { wins = 0, losses = 0 } = profile ?? {};
  const record = useText("online.hub.record", { wins, losses });
  return (
    <div className="hub-player">
      <OnlineIcon name={profile?.icon ?? ""} size={60} />
      <div className="hub-player-name">
        <span className="playing-as">{playingAs}</span>
        <span className="online-name">{profile?.name}</span>
      </div>
      <span className="online-record">{record}</span>
    </div>
  );
}

function Way({ of: { id, icon, choose }, focus }: { of: (typeof WAYS)[number]; focus: RowFocus }) {
  const name = useText(`online.hub.${id}`);
  const hint = useText(`online.hub.${id}_hint`);
  return (
    <Entry id={`way-${id}`} look="way" focus={focus} onChoose={choose}>
      <OnlineIcon name={icon} size={44} />
      <div className="way-text">
        <span className="way-name">{name}</span>
        <span className="way-hint">{hint}</span>
      </div>
    </Entry>
  );
}

/** What the player can do with others. */
export function OnlineHub() {
  const rows = useRows(WAYS[0].id);
  useStep((step) => {
    if (step === "cancel") leave();
  });
  return (
    <Scrim look="scrim online">
      <div className="online-panel hub">
        <span className="online-title">{useText("online.hub_title")}</span>
        <PlayerCard />
        {WAYS.map((way) => (
          <Way key={way.id} of={way} focus={rows.row(way.id)} />
        ))}
        <Entry id="hub-back" text="online.back" focus={rows.row("back")} onChoose={leave} />
        <Prompts>
          <Prompt action="confirm" text="online.accept" />
          <Prompt action="cancel" text="online.back" />
        </Prompts>
      </div>
    </Scrim>
  );
}
