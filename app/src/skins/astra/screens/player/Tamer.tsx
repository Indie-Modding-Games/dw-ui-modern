import { send, useSetting } from "../../../../contract/game";
import { useQuery } from "../../../../contract/query";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { useRank } from "../../../../screens/pause/player/use-rank";
import { Tools } from "./Tools";

const ROOM = 268;

/** Who the player is, and the things they always carry; `turns` is for those. */
export function Tamer({ turns }: { turns: boolean }) {
  const profile = useQuery("player.profile");
  const level = profile?.level ?? 0;
  const rank = useRank(level);
  const name = useText("pause_menu.player_level");
  return (
    <div className="astra-player-box tamer">
      <div className="astra-tamer-portrait">
        <img className="astra-tamer-picture" src="host:runtime/player-portrait" />
        <LookButton />
      </div>
      <div className="astra-tamer-name">
        <FitText text={profile?.name ?? ""} room={ROOM} size={31} />
      </div>
      <div className="astra-tamer-level">
        <span className="astra-tamer-number">{`${name} ${level}`}</span>
        <span className="astra-tamer-rank">{rank}</span>
      </div>
      <Tools turns={turns} />
    </div>
  );
}

/** Opens how the player is dressed, in a game that has more than one look. */
function LookButton() {
  const text = useText("tamer_look.tab");
  if (useSetting("tamer_look.offered") !== true) return null;
  return (
    <button className="astra-tamer-look" tabIndex={-1} onClick={() => send("tamer_look_open")}>
      {text}
    </button>
  );
}
