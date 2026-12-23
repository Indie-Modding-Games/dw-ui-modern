import { act, closeScreen, send, useStep } from "../../contract/game";
import type { Answer } from "../../contract/names";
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
const close = () => closeScreen("care_menu");

/** Opens the bag on what helps, or scolds; the other needs only explain themselves. */
function tend({ need, filter }: Need): void {
  if (filter !== "") {
    close();
    send("open_partner_menu", `shortcut:items:${filter}`);
  } else if (need === SCOLD) {
    close();
    act("partner.scold");
  }
}

function NeedRow({ need, focus }: { need: Need; focus: RowFocus }) {
  const help = useText(`care_menu.help.${need.need}`);
  const urgent = useText("care_menu.urgent");
  const idle = need.filter === "" && need.need !== SCOLD;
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

/** What the partner needs now, and the way to give it. */
export function CareMenu() {
  const care = useQuery("partner.care");
  const title = useText("care_menu.title");
  const empty = useText("care_menu.empty");
  useStep((step) => {
    if (step === "cancel" || step === "menu") close();
  });
  if (!care) return null;
  return (
    <Scrim>
      <div className="panel" data-focus-wrap="vertical">
        <span className="title ruled">{title}</span>
        {care.rows.length === 0 && <span className="care-empty">{empty}</span>}
        <Needs needs={care.rows.slice(0, LONGEST)} />
        <Prompts>
          <Prompt action="confirm" text="care_menu.act" />
          <Prompt action="cancel" text="care_menu.back" />
        </Prompts>
      </div>
    </Scrim>
  );
}
