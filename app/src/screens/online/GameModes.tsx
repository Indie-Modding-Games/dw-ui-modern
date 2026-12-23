import type { Row } from "../../contract/names";
import { useText } from "../../contract/text";
import { ModeIcon } from "./OnlineIcon";
import type { Room } from "./room-screen";

type Mode = Row<"online.modes">;

function ModeRow({ mode, at, onPress }: { mode: Mode; at: boolean; onPress: () => void }) {
  const name = useText(mode.label_key);
  const about = useText(mode.available ? mode.short_key : "online.unavailable");
  const look = [mode.selected && "selected", !mode.available && "off", at && "at"];
  return (
    <div className={`mode-row ${look.filter(Boolean).join(" ")}`} onClick={onPress}>
      <ModeIcon mode={mode.id} size={42} />
      <div className="mode-words">
        <span className="mode-name">{name}</span>
        <span className="mode-about">{about}</span>
      </div>
    </div>
  );
}

interface ModeListProps {
  modes: readonly Mode[];
  at: number;
  onPick: (at: number) => void;
}

/** The host picks what the room plays. */
export function ModeList({ modes, at, onPick }: ModeListProps) {
  return (
    <div className="online-box modes-box">
      <span className="box-title">{useText("online.modes_tab")}</span>
      {modes.map((mode, index) => (
        <ModeRow key={mode.id} mode={mode} at={index === at} onPress={() => onPick(index)} />
      ))}
    </div>
  );
}

/** A guest sees what the host picked. */
export function ModeCard({ room }: { room: Room }) {
  const name = useText(room.mode_key);
  const about = useText(`online.mode.${room.mode}.description`);
  return (
    <div className="online-box mode-card">
      <div className="mode-scene">
        <ModeIcon mode={room.mode} size={168} />
      </div>
      <p className="mode-card-name">{name}</p>
      <p className="mode-card-about">{about}</p>
    </div>
  );
}
