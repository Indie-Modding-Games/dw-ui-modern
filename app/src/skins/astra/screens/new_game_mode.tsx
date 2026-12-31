import { send, useSetting, useStep } from "../../../contract/game";
import { usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";
import { Prompt } from "../../../parts/Prompt";
import { Scrim } from "../../../parts/Scrim";
import { useRows } from "../../../parts/use-rows";
import { Scenery } from "../../../screens/title/Scenery";
import { type Mode, ModeCard } from "./modes/ModeCard";
import { useModeText } from "./modes/texts";
import "./modes/modes.css";

export const room = { width: 1200, height: 700 };

/** The game lists six at most: its own two, and those of the mods. */
const MOST = 6;
const BACK = "back";

function useModes(): readonly Mode[] {
  const count = Math.min(MOST, useSetting("new_game_mode.count") ?? 0);
  const ids = usePlaces("new_game_mode.<n>.id");
  const names = usePlaces("new_game_mode.<n>.name");
  const abouts = usePlaces("new_game_mode.<n>.description");
  return Array.from({ length: count }, (_, at) => `${at}`).map((at) => ({
    id: ids.text(at),
    name: names.text(at),
    about: abouts.text(at),
  }));
}

/** The modes of a new game side by side, with what changes from one to another. */
export default function AstraModes() {
  const modes = useModes();
  const rows = useRows("0");
  const back = () => send("new_game_mode_back", true);
  useStep((step) => {
    if (step === "cancel" || step === "menu") back();
  });
  return (
    <Scrim look="scrim title-back" back={<Scenery soft />}>
      <div className={`astra-modes ${modes.length > 2 ? "many" : ""}`}>
        <div className="astra-modes-head">
          <span className="astra-modes-title">{useText("modes.title")}</span>
          <span className="astra-modes-fixed">{useModeText("fixed")}</span>
        </div>
        <div className="astra-modes-list">
          {modes.map((mode, at) => (
            <ModeCard
              key={mode.id}
              mode={mode}
              focus={rows.row(`${at}`)}
              onChoose={() => send("new_game_mode", mode.id)}
            />
          ))}
        </div>
        <div className="astra-modes-foot">
          <button className="astra-modes-back" {...rows.row(BACK)} onClick={back}>
            {useText("common.back")}
          </button>
          <div className="astra-modes-keys">
            <Prompt action="confirm" text="common.accept" />
            <Prompt action="cancel" text="common.back" />
          </div>
        </div>
      </div>
    </Scrim>
  );
}
