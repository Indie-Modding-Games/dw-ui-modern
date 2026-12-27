import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { Prompt } from "../../parts/Prompt";
import { MapIcon } from "../map/MapIcon";
import type { Said } from "./use-asks";
import { useWords } from "./words";

const ROOM = 848;
const NOTHING: Said = { words: {}, failed: true };

/** What was done last, or why it was not. */
function SaidLine({ said }: { said: Said | null }) {
  const { words, failed } = said ?? NOTHING;
  const what = useWords(words);
  const done = useText("dev_menu.done", { what });
  if (what === "") return null;
  return (
    <div className="dev-said">
      {!failed && <MapIcon name="visited" />}
      <FitText text={failed ? what : done} room={ROOM} size={18} />
    </div>
  );
}

export function DevFoot({ said, atTitle }: { said: Said | null; atTitle: boolean }) {
  return (
    <>
      <SaidLine said={said} />
      <div className="dev-keys">
        {!atTitle && (
          <Prompt back="tab_previous" action="tab_next" text="dev_menu.prompt.section" />
        )}
        <Prompt back="move_left" action="move_right" text="pause_menu.hint.change" />
        <Prompt action="confirm" text="common.accept" />
        <Prompt action="cancel" text="common.back" />
      </div>
    </>
  );
}
