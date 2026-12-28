import { useState } from "react";
import { send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { Scrim } from "../../parts/Scrim";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { type Skin, skinOf, SKINS } from "../../skins/skins";
import { Scenery } from "./Scenery";
import "../../styles/title.css";

interface ChoiceProps {
  skin: Skin;
  focus: RowFocus;
  onChoose: () => void;
}

function Choice({ skin: { id, name, saved }, focus, onChoose }: ChoiceProps) {
  const hint = useText(`ui_skin.${saved}.hint`);
  return (
    <Entry id={`skin-${id}`} look="skin-choice" focus={focus} onChoose={onChoose}>
      <span className="skin-name">{name}</span>
      <span className="skin-hint">{hint}</span>
    </Entry>
  );
}

/** Asks for the look on the first start; each one is on while the cursor is on it. There is no way back. */
export function SkinPicker() {
  const worn = skinOf(useSetting("ui_skin") ?? "");
  const rows = useRows(worn.id);
  const heading = useText("skin_picker.title");
  /** The look the box had as the pointer came in: it keeps that place, so no row slips from under it. */
  const [held, setHeld] = useState("");

  const focusOf = (skin: Skin): RowFocus => {
    const focus = rows.row(skin.id);
    const show = () => {
      focus.onFocus();
      if (skin !== worn) send("ui_skin_preview", skin.saved);
    };
    const enter = () => {
      setHeld((before) => before || worn.id);
      focus.onPointerEnter();
    };
    return { ...focus, onFocus: show, onPointerEnter: enter };
  };
  const choose = (skin: Skin) => {
    send("ui_skin", skin.saved);
    send("skin_picker_done");
  };

  return (
    <Scrim look="scrim title-back" back={<Scenery soft />}>
      <div className="skin-shade" />
      <div
        className={`panel skin-picker ${held && `held-${held}`}`}
        data-focus-wrap="vertical"
        onPointerLeave={() => setHeld("")}
      >
        <span className="title ruled">{heading}</span>
        {SKINS.map((skin) => (
          <Choice key={skin.id} skin={skin} focus={focusOf(skin)} onChoose={() => choose(skin)} />
        ))}
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
        </Prompts>
      </div>
    </Scrim>
  );
}
