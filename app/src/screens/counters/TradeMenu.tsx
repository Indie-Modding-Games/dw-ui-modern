import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { AmountBox } from "../../parts/AmountBox";
import { RowTaps } from "../../parts/RowTaps";
import { SpeakerBox } from "../../parts/SpeakerBox";
import { tapAnswer, tapRow, useListWheel } from "../../parts/taps";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import "../../styles/game-rule.css";
import "../../styles/list-window.css";
import "../../styles/trade.css";

const ROWS = 3;
const CURSOR_TOP = 75;
const ROW = 54;
const LISTED: readonly string[] = ["list", "confirm", "choice", "amount"];
/** The keeper only waits for the player to go on. */
const WAITING: readonly string[] = ["greeting", "thanks", "bag_full", "farewell"];
/** Whether the columns say what is wanted and had, in place of the names the story gives them. */
const PLAIN_COLUMNS: PerSkin<boolean> = { pixel: true, astra: false };
/** Where the line names what the player offers. */
const OFFERED = /\{item:pstat=\d+\}/g;
/** The names of both columns are one text, with a gap between them. */
const COLUMNS = /^(.*?)\s{2,}(.+)$/;
const TRADED = "-";

const press = (step: string) => send("trade_action", step);

function columnsOf(label: string): [string, string] {
  const [, give, get] = COLUMNS.exec(label) ?? [];
  if (give !== undefined && get !== undefined) return [give, get];
  const words = label.split(/\s+/).filter((word) => word !== "");
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), words.slice(half).join(" ")];
}

interface TradeProps {
  give: string;
  get: string;
  owned: boolean;
  traded: boolean;
}

function Trade({ give, get, owned, traded }: TradeProps) {
  return (
    <div className={`trade-row ${owned ? "" : "missing"}`}>
      {traded && <span className="trade-mark">{TRADED}</span>}
      <span className={`trade-give ${traded ? "after-mark" : ""}`}>{useText(give)}</span>
      <span>{useText(get)}</span>
    </div>
  );
}

/** What each trade asks and gives; with an amount to choose, only the chosen one. */
function Trades({ only, choosing }: { only: boolean; choosing: boolean }) {
  const gives = usePlaces("trade.row.<n>.give");
  const gets = usePlaces("trade.row.<n>.get");
  const owned = usePlaces("trade.row.<n>.owned");
  const traded = usePlaces("trade.row.<n>.traded");
  const named = columnsOf(useText(useSetting("trade.label_key") ?? ""));
  const plain: [string, string] = [useText("list_labels.want"), useText("list_labels.have")];
  const [give, get] = useSkin(PLAIN_COLUMNS) ? plain : named;
  const cursor = useSetting("trade.cursor") ?? 0;
  const total = Math.min(ROWS, useSetting("trade.total") ?? 0);
  const place = { cursor, top: 0, total };
  useListWheel(press, place, ROWS, choosing);
  const shown = only ? [cursor] : Array.from({ length: total }, (_, row) => row);
  return (
    <div className={`trade-window ${only ? "single" : ""}`}>
      <span className="trade-label">{give}</span>
      <span className="trade-label get">{get}</span>
      <div className="game-rule" />
      <div className="list-cursor" style={{ top: CURSOR_TOP + (only ? 0 : ROW * cursor) }} />
      <div className="trade-rows">
        {shown.map((row) => {
          const at = `${row}`;
          return (
            <Trade
              key={at}
              give={gives.text(at)}
              get={gets.text(at)}
              owned={owned.on(at)}
              traded={traded.on(at)}
            />
          );
        })}
      </div>
      {choosing && (
        <RowTaps
          top={CURSOR_TOP}
          row={ROW}
          shown={total}
          onRow={(row) => tapRow(press, place, row)}
        />
      )}
    </div>
  );
}

function Amount() {
  const at = `${useSetting("trade.cursor") ?? 0}`;
  const count = useSetting("trade.amount.value") ?? 0;
  const give = useText(usePlaces("trade.row.<n>.give").text(at));
  const get = useText(usePlaces("trade.row.<n>.get").text(at));
  return (
    <AmountBox
      look="left"
      line={useText("bulk.give", { count, item: give })}
      back={useText("bulk.get", { count, item: get })}
      value={count}
      most={useSetting("trade.amount.most") ?? 0}
      onStep={(by) => press(by > 0 ? "right" : "left")}
    />
  );
}

function Talk({ phase }: { phase: string }) {
  const answers = phase === "choice";
  const player = useSetting("trade.player") ?? "";
  const speaker = useText(useSetting("trade.speaker") ?? "");
  const offered = useText(useSetting("trade.offered_key") ?? "");
  const chosen = useSetting("trade.choice") ?? 0;
  return (
    <SpeakerBox
      look="counter"
      speaker={answers ? player : speaker}
      player={answers}
      text={useText(useSetting("trade.line_key") ?? "").replace(OFFERED, () => offered)}
      chosen={answers ? chosen : undefined}
      onAnswer={(answer) => tapAnswer(press, chosen, answer)}
      waits={WAITING.includes(phase)}
    />
  );
}

/** Someone who trades an item for another. */
export function TradeMenu() {
  const phase = useSetting("trade.phase") ?? "";
  useStep(press);
  return (
    <>
      {LISTED.includes(phase) && <Trades only={phase === "amount"} choosing={phase === "list"} />}
      <Talk phase={phase} />
      {phase === "amount" && <Amount />}
    </>
  );
}
