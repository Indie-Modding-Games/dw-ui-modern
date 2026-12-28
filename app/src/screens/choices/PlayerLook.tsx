import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/choices.css";

const SLOTS = [
  "body",
  "skin",
  "hairstyle",
  "hair_colour",
  "face",
  "shirt",
  "trousers",
  "shoes",
  "backpack",
] as const;
const DONE = "look-done";

function LookSlot({ slot, part, focus }: { slot: string; part: string; focus: RowFocus }) {
  const base = useText("tamer_look.base");
  const own = useText(part);
  return (
    <Entry id="hinted" focus={focus} onChoose={() => send("tamer_look_next", slot)}>
      <span>{useText(`tamer_look.slot_${slot}`)}</span>
      <span className="hint">{`< ${part === "" ? base : own} >`}</span>
    </Entry>
  );
}

/** How the player looks; the game shows each change behind the panel. */
export function PlayerLook() {
  const choices = usePlaces("tamer_look.choices.<slot>");
  const parts = usePlaces("tamer_look.part.<slot>");
  const slots = SLOTS.filter((slot) => choices.number(slot) > 1);
  const rows = useRows(slots[0] ?? DONE);
  const done = () => send("tamer_look_done");
  useStep((step) => {
    if (step === "cancel" || step === "menu") done();
    else if (rows.focused === DONE) return;
    else if (step === "left") send("tamer_look_previous", rows.focused);
    else if (step === "right") send("tamer_look_next", rows.focused);
  });
  return (
    <Scrim look="scrim look">
      <div className="panel listed look-panel" data-focus-wrap="vertical">
        <span className="title ruled">{useText("tamer_look.title")}</span>
        {slots.map((slot) => (
          <LookSlot key={slot} slot={slot} part={parts.text(slot)} focus={rows.row(slot)} />
        ))}
        <Entry id="hinted" look="look-done" focus={rows.row(DONE)} onChoose={done}>
          <span>{useText("tamer_look.done")}</span>
        </Entry>
        <Prompts>
          <Prompt back="left" action="right" text="tamer_look.change" />
          <Prompt action="confirm" text="common.accept" />
        </Prompts>
      </div>
    </Scrim>
  );
}
