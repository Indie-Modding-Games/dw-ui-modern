import { closeScreen, send, useSetting, useStep } from "../../contract/game";
import type { Answer, GameEvent } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { type RowFocus, useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/care-menu.css";

type Need = Answer<"partner.care">["rows"][number];

const LONGEST = 9;
const SCOLD = "scold";
const BAG: readonly GameEvent[] = ["bag.changed"];
const close = () => closeScreen("care_menu");

/** Opens the bag on what helps, spends the item at hand or scolds; the other needs only explain themselves. */
function tend({ need, filter, slot }: Need): void {
  if (filter !== "") {
    close();
    send("open_partner_menu", `shortcut:items:${filter}`);
  } else if (slot !== null) {
    send("bag_use", slot);
  } else if (need === SCOLD) {
    close();
    send("scold");
  }
}

function NeedRow({ need, focus }: { need: Need; focus: RowFocus }) {
  const { slot, item, item_count: count } = need;
  const name = useText(slot === null ? "" : item);
  const help = useText(`care_menu.help.${slot === null ? need.need : "toilet_item"}`, {
    item: name,
    count,
  });
  const urgent = useText("care_menu.urgent");
  const idle = need.filter === "" && slot === null && need.need !== SCOLD;
  return (
    <Entry
      id="care-need"
      look={`${need.urgent ? "urgent" : ""} ${idle ? "idle" : ""}`}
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

/** What came of an item that was spent here without a scene. */
function Result() {
  const key = useSetting("bag.result") ?? "";
  const name = useText(useSetting("bag.result_item") ?? "");
  const text = useText(key, { name });
  return key === "" ? null : <span className="care-answer">{text}</span>;
}

/** What the partner needs now, and the way to give it. */
export function CareMenu() {
  const care = useQuery("partner.care", BAG);
  const title = useText("care_menu.title");
  const empty = useText("care_menu.empty");
  useStep((step) => {
    if (step === "cancel" || step === "menu") close();
  });
  if (!care) return null;
  return (
    <Scrim look="scrim sheet-scrim">
      <div className="panel care-panel" data-focus-wrap="vertical">
        <span className="title ruled">{title}</span>
        {care.rows.length === 0 && <span className="care-empty">{empty}</span>}
        <Needs needs={care.rows.slice(0, LONGEST)} />
        <Result />
        <Prompts>
          <Prompt action="confirm" text="care_menu.act" />
          <Prompt action="cancel" text="care_menu.back" />
        </Prompts>
      </div>
    </Scrim>
  );
}
