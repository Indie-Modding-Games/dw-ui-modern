import { useHostState } from "@adoriona/orion-react";
import { useState } from "react";
import { useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { useCapitals } from "../../parts/capitals";
import { useStill } from "../../parts/motion/still";
import { PromptedText } from "../../parts/PromptedText";
import { useRows } from "../../parts/use-rows";
import { useTicks } from "../../parts/use-ticks";

/** How often a second the line shows or hides, waiting and once it was answered. */
const WAITING = 2;
const ANSWERED = 10;

/** Where the key goes, which the capitals must leave as it is. */
const KEY = "@@";

/** What goes on with the device in use: the mouse counts once it came over the window. */
function useLine(pointer: boolean): string {
  const touch = useTouch();
  const gamepad = useHostState("host.device") === "gamepad";
  const key = useText("main_menu.press_key", { key: KEY });
  const tap = useText("main_menu.press_touch");
  const click = useText("main_menu.press_click");
  const pressed = pointer && !gamepad ? click : key;
  const line = useCapitals(touch ? tap : pressed);
  return line.replace(KEY, gamepad ? "{prompt:pause}" : "{prompt:confirm}");
}

/** The island before the menu: the whole window is the button. */
export function PressStart({ answered, onStart }: { answered: boolean; onStart: () => void }) {
  const [pointer, setPointer] = useState(false);
  const still = useStill();
  const hidden = useTicks(answered ? ANSWERED : WAITING, !still) % 2 === 1;
  const row = useRows("press-start").row("press-start");
  const line = useLine(pointer);
  useStep((step) => {
    setPointer(false);
    if (step === "menu") onStart();
  });
  return (
    <button
      className="press-start"
      {...row}
      onPointerEnter={() => {
        row.onPointerEnter();
        setPointer(true);
      }}
      onClick={onStart}
    >
      <div className={`press-start-line ${hidden ? "off" : ""}`}>
        <PromptedText text={line} />
      </div>
    </button>
  );
}
