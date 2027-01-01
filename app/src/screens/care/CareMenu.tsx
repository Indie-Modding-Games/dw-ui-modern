import {
  canTend,
  type Need,
  tend,
  useCareResult,
  useNeeds,
  useNeedTexts,
} from "../../contract/screens/care_menu";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/care-menu.css";

const LONGEST = 9;

function NeedRow({ need, focus }: { need: Need; focus: RowFocus }) {
  const { help } = useNeedTexts(need);
  const urgent = useText("care_menu.urgent");
  return (
    <Entry
      id="care-need"
      look={`${need.urgent ? "urgent" : ""} ${canTend(need) ? "" : "idle"}`}
      text={`care_menu.need.${need.need}`}
      focus={focus}
      onChoose={() => tend(need)}
    >
      <span className="need-help">{help}</span>
      {need.urgent && <span className="need-mark">{urgent}</span>}
    </Entry>
  );
}

function Needs({ needs }: { needs: readonly Need[] }) {
  const rows = useRows("need-0");
  return (
    <>
      {needs.map((need, at) => (
        <NeedRow key={at} need={need} focus={rows.row(`need-${at}`)} />
      ))}
    </>
  );
}

function Result() {
  const text = useCareResult();
  return text === "" ? null : <span className="care-answer">{text}</span>;
}

/** What the partner needs now, and the way to give it. */
export function CareMenu() {
  const needs = useNeeds();
  const title = useText("care_menu.title");
  const empty = useText("care_menu.empty");
  if (!needs) return null;
  return (
    <Scrim look="scrim sheet-scrim">
      <div className="panel care-panel" data-focus-wrap="vertical">
        <span className="title ruled">{title}</span>
        {needs.length === 0 && <span className="care-empty">{empty}</span>}
        <Needs needs={needs.slice(0, LONGEST)} />
        <Result />
        <Prompts>
          <Prompt action="confirm" text="care_menu.act" />
          <Prompt action="cancel" text="care_menu.back" />
        </Prompts>
      </div>
    </Scrim>
  );
}
