import { act, closeScreen, openScreen, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { FitText } from "../../parts/FitText";
import { OnlineBack } from "../../parts/OnlineBack";
import { Prompt, Prompts } from "../../parts/Prompt";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { Icon, type IconName, OnlineIcon } from "./OnlineIcon";
import { SMALL, TITLE } from "./letters";
import { Scrim } from "../../parts/Scrim";
import "../../styles/online.css";

const leaveFor = (go: () => void) => () => {
  closeScreen("online_hub");
  go();
};
const leave = leaveFor(() => act("online.close"));

interface WayOut {
  id: string;
  icon: PerSkin<IconName>;
  choose: () => void;
}

const WAYS: readonly [WayOut, ...WayOut[]] = [
  {
    id: "rooms",
    icon: { pixel: "egg", astra: "partner" },
    choose: leaveFor(() => openScreen("online_rooms")),
  },
  {
    id: "profile",
    icon: { pixel: "avatar", astra: "player" },
    choose: leaveFor(() => openScreen("online_profile")),
  },
];

/** The room of the names, of the record and of the words of an entry. */
const NAME_ROOM = 420;
const RECORD_ROOM = 200;
const WAY_ROOM = 606;
const WAY_ICON: PerSkin<number> = { pixel: 46, astra: 48 };
const FACE: PerSkin<number> = { pixel: 72, astra: 64 };
const RECORD = { pixel: TITLE, astra: SMALL };

function PlayerCard() {
  const profile = useQuery("online.profile");
  const playingAs = useText("online.hub.playing_as");
  const { wins = 0, losses = 0 } = profile ?? {};
  const record = useText("online.hub.record", { wins, losses });
  return (
    <div className="hub-player">
      <OnlineIcon name={profile?.icon ?? ""} size={useSkin(FACE)} />
      <div className="hub-player-name">
        <span className="playing-as">{playingAs}</span>
        <div className="online-name">
          <FitText text={profile?.name ?? ""} room={NAME_ROOM} {...TITLE} />
        </div>
      </div>
      <div className="online-record">
        <FitText text={record} room={RECORD_ROOM} {...useSkin(RECORD)} held="right" />
      </div>
    </div>
  );
}

function Way({ of: { id, icon, choose }, focus }: { of: WayOut; focus: RowFocus }) {
  const name = useText(`online.hub.${id}`);
  const hint = useText(`online.hub.${id}_hint`);
  return (
    <Entry id={`way-${id}`} look="way" focus={focus} onChoose={choose}>
      <Icon name={useSkin(icon)} size={useSkin(WAY_ICON)} />
      <div className="way-text">
        <div className="way-name">
          <FitText text={name} room={WAY_ROOM} {...TITLE} />
        </div>
        <div className="way-hint">
          <FitText text={hint} room={WAY_ROOM} {...SMALL} />
        </div>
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
    <Scrim look="scrim online" back={<OnlineBack />}>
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
