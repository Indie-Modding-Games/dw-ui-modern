import { useRef } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { Entry } from "../../parts/Entry";
import { PackIcon } from "../../parts/PackIcon";
import { pageStep } from "../../parts/use-pages";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import "../../styles/choices.css";

const SLOTS = 8;
const ROW = 4;
const ICON = 96;
/** An egg's own sheet has it as the game would draw it, in pixels and smooth. */
const RETAIL_EGG = "0 0 96 96";
const DRAWN_EGG: PerSkin<string> = { pixel: "0 96 96 96", astra: "96 0 192 192" };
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
  const icon = own || (shell?.icon ?? "");
  const drawn = useSkin(DRAWN_EGG);
  const ownRect = useSetting("item_art") === "classic" ? RETAIL_EGG : drawn;
  return (
    <Entry id="egg" focus={focus} onChoose={onChoose}>
      <div className="egg-ring" />
      <div className="egg-icon">
        <PackIcon icon={icon} rect={own ? ownRect : (shell?.rect ?? "")} size={ICON} />
      </div>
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
    <Scrim look="scrim bare">
      <div className={`panel egg-panel ${count > ROW ? "two-rows" : ""}`}>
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
      </div>
    </Scrim>
  );
}
