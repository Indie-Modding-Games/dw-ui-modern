import { useRef } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { PackIcon } from "../../parts/PackIcon";
import { pageStep } from "../../parts/use-pages";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/choices.css";

const SLOTS = 8;
const ICON = 36;
const OWN_ICON = "0 0 96 96";
/** The eggs of the game in its own sheet, by what their shell looks like. */
const SHELLS = [
  { rect: "96 0 32 32", icon: "/texture/etcdat/tama?palette=4" },
  { rect: "160 0 32 32", icon: "/texture/etcdat/tama?palette=5" },
  { rect: "192 0 32 32", icon: "/texture/etcdat/tama?palette=6" },
  { rect: "128 0 32 32", icon: "/texture/etcdat/tama?palette=7" },
] as const;

interface EggProps {
  slot: number;
  focus: RowFocus;
  onChoose: () => void;
}

function Egg({ slot, focus, onChoose }: EggProps) {
  const own = useSetting(`egg_box_egg_${slot}_icon` as "egg_box_egg_1_icon") ?? "";
  const shell = SHELLS[useSetting(`egg_box_egg_${slot}_shell` as "egg_box_egg_1_shell") ?? -1];
  const label = useText("egg_box.egg", { number: slot });
  const icon = own || (shell?.icon ?? "");
  return (
    <Entry id="egg" focus={focus} onChoose={onChoose}>
      <div className="egg-icon">
        <PackIcon icon={icon} rect={own ? OWN_ICON : (shell?.rect ?? "")} size={ICON} />
      </div>
      <span className="entry-text">{label}</span>
    </Entry>
  );
}

/** The egg a new partner comes from. */
export function EggBox() {
  const count = Math.min(SLOTS, useSetting("egg_box_eggs") ?? 0);
  const taken = useRef(false);
  const rows = useRows("0");
  const choose = (egg: number) => {
    if (taken.current) return;
    taken.current = true;
    send("egg_box_choose", egg);
    send("egg_box_closed", egg);
  };
  useStep((step) => {
    if (pageStep(step) === 0 || count === 0) return;
    rows.focus(`${(Number(rows.focused) + pageStep(step) + count) % count}`);
  });
  return (
    <Scrim>
      <div className="panel egg-panel" data-focus-wrap="vertical">
        <span className="title ruled">{useText("egg_box.title")}</span>
        {Array.from({ length: count }, (_, egg) => {
          const focus = rows.row(`${egg}`);
          const moved = () => {
            if (rows.focused !== "" && rows.focused !== `${egg}`) send("egg_box_move", egg);
            focus.onFocus();
          };
          return (
            <Egg
              key={egg}
              slot={egg + 1}
              focus={{ ...focus, onFocus: moved }}
              onChoose={() => choose(egg)}
            />
          );
        })}
        <Prompts>
          <Prompt action="confirm" text="egg_box.take" />
        </Prompts>
      </div>
    </Scrim>
  );
}
