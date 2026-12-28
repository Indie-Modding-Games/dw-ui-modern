import type { Row } from "../../contract/names";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { NAMES, SMALL } from "./letters";
import { ModeIcon } from "./OnlineIcon";
import { RoomScene } from "./RoomScene";
import type { Room } from "./room-screen";

const SHAPE: PerSkin<{ icon: number; room: number }> = {
  pixel: { icon: 44, room: 328 },
  astra: { icon: 46, room: 356 },
};

const SCENE: PerSkin<number> = { pixel: 108, astra: 200 };

type Mode = Row<"online.modes">;

function ModeRow({ mode, at, onPress }: { mode: Mode; at: boolean; onPress: () => void }) {
  const name = useText(mode.label_key);
  const about = useText(mode.available ? mode.short_key : "online.unavailable");
  const look = [mode.selected && "selected", !mode.available && "off", at && "at"];
  const { icon, room } = useSkin(SHAPE);
  return (
    <div className={`mode-row ${look.filter(Boolean).join(" ")}`} onClick={onPress}>
      <span className="entry-cursor" />
      <ModeIcon mode={mode.id} size={icon} />
      <div className="mode-words">
        <div className="mode-name">
          <FitText text={name} room={room} {...useSkin(NAMES)} />
        </div>
        <div className="mode-about">
          <FitText text={about} room={room} {...SMALL} />
        </div>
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
      <RoomScene mode={room.mode} height={useSkin(SCENE)} />
      <p className="mode-card-name">{name}</p>
      <p className="mode-card-about">{about}</p>
    </div>
  );
}
