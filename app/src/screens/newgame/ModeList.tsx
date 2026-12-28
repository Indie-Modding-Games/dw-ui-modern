import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { AcceptPrompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/new-game.css";
import { Scenery } from "../title/Scenery";

const MOST = 6;
const BACK = "mode-back";

/** The modes of a new game, when the packs have more than one. */
export function ModeList() {
  const count = Math.min(MOST, useSetting("new_game_mode.count") ?? 0);
  const ids = usePlaces("new_game_mode.<n>.id");
  const names = usePlaces("new_game_mode.<n>.name");
  const abouts = usePlaces("new_game_mode.<n>.description");
  const rows = useRows("0");
  const back = () => send("new_game_mode_back", true);
  const about = useText(rows.focused === BACK ? "" : abouts.text(rows.focused));
  useStep((step) => {
    if (step === "cancel" || step === "menu") back();
  });
  return (
    <Scrim look="scrim title-back" back={<Scenery soft />}>
      <div className="panel new-game modes" data-focus-wrap="vertical">
        <span className="title ruled">{useText("modes.title")}</span>
        {Array.from({ length: count }, (_, at) => `${at}`).map((at) => (
          <Entry
            key={at}
            id={`mode-${at}`}
            text={names.text(at)}
            focus={rows.row(at)}
            onChoose={() => send("new_game_mode", ids.text(at))}
          />
        ))}
        <div className="rule-about">{about}</div>
        <Entry id={BACK} text="common.back" focus={rows.row(BACK)} onChoose={back} />
        <AcceptPrompts />
      </div>
    </Scrim>
  );
}
