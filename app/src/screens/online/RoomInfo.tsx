import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import type { Letters } from "../../parts/FitLabel";
import { textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { FINE, SMALL } from "./letters";
import { RoomScene } from "./RoomScene";
import type { Room } from "./room-screen";

const SCENE = 64;
/** With nine rows under it. */
const LOW_SCENE = 50;
/** The room of a label and its value, which share a line in Retro. */
const LINE = 346;
const GAP = 10;
/** The room of a value under its label and beside it. */
const UNDER = 344;
const BESIDE = 168;

/** A longer room name would be squeezed past reading, so it is cut. */
const SQUEEZED_LETTERS = 24;

interface InfoRowProps {
  name: string;
  value: string;
  look?: string;
  cut?: boolean;
  /** Takes two lines in Astra. */
  wide?: boolean;
  /** Has smaller letters in Retro. */
  long?: boolean;
}

function useValue(label: string, { wide, long }: InfoRowProps) {
  const beside = LINE - GAP - textWidth(label, "small") * FINE.size;
  const values: PerSkin<{ letters: Letters; room: number; held: "left" | "right" }> = {
    pixel: { letters: long ? FINE : SMALL, room: beside, held: "right" },
    astra: { letters: SMALL, room: wide ? UNDER : BESIDE, held: "left" },
  };
  return useSkin(values);
}

function InfoRow(props: InfoRowProps) {
  const { name, value, look = "", cut = false, wide = false, long = false } = props;
  const label = useText(`online.info.${name}`);
  const { letters, room, held } = useValue(label, props);
  return (
    <div className={`info-row ${wide ? "wide" : ""} ${long ? "long" : ""}`}>
      <span className="info-label">{label}</span>
      <div className={`info-value ${look}`}>
        {cut ? value : <FitText text={value} room={room} {...letters} held={held} />}
      </div>
    </div>
  );
}

/** The difficulty is the host's; a guest with another one sees that theirs is not used. */
function DifficultyRow({ room, textKey }: { room: Room; textKey: string }) {
  const own = useSetting("coop_difficulty");
  const host = useText(textKey);
  const ownText = useText(own ? `pause_menu.coop_difficulty.${own}` : "");
  const both = useText("online.info.difficulty_own", { host, own: ownText });
  const differs = !room.host && own && own !== room.coop_difficulty;
  return <InfoRow name="difficulty" value={differs ? both : host} wide />;
}

function RoamRow({ textKey }: { textKey: string }) {
  return <InfoRow name="roam" value={useText(textKey)} wide />;
}

/** The card of the room. */
export function RoomInfo({ room, code }: { room: Room; code: string }) {
  const host = room.members.find((member) => member.host)?.name ?? "";
  const mode = useText(room.mode_key);
  const phase = useText(room.phase_key);
  const { length: players } = room.members;
  const count = useText("online.players", { players, capacity: room.capacity });
  const access = useText("online.visibility.joining", {
    visibility: useText(room.listed ? "online.visibility.public" : "online.visibility.private"),
    joining: useText(room.open_to_join ? "online.join_open" : "online.join_closed"),
  });
  const campaign = room.mode === "campaign";
  const roam = campaign ? room.coop_roam_key : null;
  return (
    <div className="online-box info-box">
      <RoomScene mode={room.mode} height={roam ? LOW_SCENE : SCENE} />
      <InfoRow
        name="room"
        value={room.name}
        cut={[...room.name].length > SQUEEZED_LETTERS}
        wide
        long
      />
      <InfoRow name="code" value={code} />
      <InfoRow name="host" value={host} wide />
      <InfoRow name="mode" value={mode} look="accent" />
      <InfoRow name="state" value={phase} />
      <InfoRow name="players" value={count} />
      <InfoRow name="visibility" value={access} long />
      {campaign && room.coop_difficulty_key !== null && (
        <DifficultyRow room={room} textKey={room.coop_difficulty_key} />
      )}
      {roam && <RoamRow textKey={roam} />}
    </div>
  );
}
