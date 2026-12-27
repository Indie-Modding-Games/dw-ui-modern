import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { ModeIcon } from "./OnlineIcon";
import type { Room } from "./room-screen";

const VALUE = { room: 172, size: 22 };
/** A longer room name would be squeezed past reading, so it is cut. */
const SQUEEZED_LETTERS = 24;

interface InfoRowProps {
  name: string;
  value: string;
  look?: string;
  cut?: boolean;
}

function InfoRow({ name, value, look = "", cut = false }: InfoRowProps) {
  return (
    <div className="info-row">
      <span className="info-label">{useText(`online.info.${name}`)}</span>
      <span className={`info-value ${look}`}>
        {cut ? value : <FitText text={value} bold {...VALUE} />}
      </span>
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
  return <InfoRow name="difficulty" value={differs ? both : host} />;
}

function RoamRow({ textKey }: { textKey: string }) {
  return <InfoRow name="roam" value={useText(textKey)} />;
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
      <div className={`mode-scene ${roam ? "low" : ""}`}>
        <ModeIcon mode={room.mode} size={roam ? 40 : 60} />
      </div>
      <InfoRow name="room" value={room.name} cut={[...room.name].length > SQUEEZED_LETTERS} />
      <InfoRow name="code" value={code} />
      <InfoRow name="host" value={host} />
      <InfoRow name="mode" value={mode} look="accent" />
      <InfoRow name="state" value={phase} />
      <InfoRow name="players" value={count} />
      <InfoRow name="visibility" value={access} />
      {campaign && room.coop_difficulty_key !== null && (
        <DifficultyRow room={room} textKey={room.coop_difficulty_key} />
      )}
      {roam && <RoamRow textKey={roam} />}
    </div>
  );
}
