import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";

const OPPONENT = "kar.penguinmon_dialogue.0000";

/** How the match that wins a citizen goes. */
export function RecruitScore() {
  const player = Math.floor(useSetting("curling_recruit.player") ?? 0);
  const opponent = Math.floor(useSetting("curling_recruit.opponent") ?? 0);
  const throws = {
    player: Math.floor(useSetting("curling_recruit.player_throws") ?? 0),
    opponent: Math.floor(useSetting("curling_recruit.opponent_throws") ?? 0),
  };
  const name = useText(OPPONENT);
  const score = useText("curling.recruit.score", { player, opponent, name });
  const left = useText("curling.recruit.throws", throws);
  const ahead = useText("curling.recruit.ahead", { name });
  const behind = useText("curling.recruit.behind", { gap: opponent - player });
  const level = useText("curling.recruit.level");
  const perfect = useText("curling.recruit.perfect");
  const leads = player > opponent;
  const standing = player < opponent ? behind : level;
  return (
    <div className="recruit-box">
      <div className="recruit-line">
        <span>{score}</span>
        <span>{left}</span>
      </div>
      <div className="recruit-line">
        <span className={leads ? "recruit-good ahead" : ""}>{leads ? ahead : standing}</span>
        <span className="recruit-good">
          {useSetting("curling_recruit.perfect") === true ? perfect : ""}
        </span>
      </div>
    </div>
  );
}
