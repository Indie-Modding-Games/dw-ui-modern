import { useQuery } from "../../../../contract/query";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const ROOM = 180;

const clockOf = (seconds: number): string => {
  const minutes = Math.floor((seconds % HOUR) / MINUTE);
  return `${Math.floor(seconds / HOUR)} h ${String(minutes).padStart(2, "0")} min`;
};

/** What the game counts of the player. */
export function Figures() {
  const profile = useQuery("player.profile");
  return (
    <div className="astra-figures">
      <Figure name="pause_menu.player_bits" value={String(profile?.bits ?? 0)} look="bits" />
      <Figure name="pause_menu.player_time" value={clockOf(profile?.seconds ?? 0)} />
      <Figure name="pause_menu.player_raised" value={String(profile?.raised ?? 0)} />
    </div>
  );
}

function Figure({ name, value, look = "" }: { name: string; value: string; look?: string }) {
  return (
    <div className="astra-player-box figure">
      <FitText text={useText(name)} room={ROOM} size={22} />
      <div className={`astra-figure-value ${look}`}>
        <FitText text={value} room={ROOM} size={31} />
      </div>
    </div>
  );
}
