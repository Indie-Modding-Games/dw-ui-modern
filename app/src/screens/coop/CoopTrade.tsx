import { useState } from "react";
import { cue, send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { PromptedText } from "../../parts/PromptedText";
import { useCursor } from "../../parts/use-cursor";
import { type AskAnswer, AskBox } from "./AskBox";
import { CoopButton } from "./CoopButton";
import { usePlayerName } from "./player-name";
import { MoreRows, TradeColumn, TradeRow, TradeState } from "./TradeColumn";
import { type BagItem, useBag, useOffer } from "./trade-items";
import "../../styles/coop.css";
import "../../styles/coop-trade.css";

const BAG_ROWS = 10;
const OFFER_ROWS = 8;
const ACTIONS = 2;
const COLUMNS = ["bag", "own", "actions"] as const;
type Column = (typeof COLUMNS)[number];

const cancel = () => send("coop_trade_cancel");
const refuse = () => send("coop_trade_answer", false);

const INVITED: readonly AskAnswer[] = [
  { text: "coop_trade.accept", choose: () => send("coop_trade_answer", true) },
  { text: "coop_trade.refuse", choose: refuse },
];
const ASKING: readonly AskAnswer[] = [{ text: "coop_trade.cancel", choose: cancel }];

function TradeAsk({ invited }: { invited: boolean }) {
  const name = usePlayerName("coop_trade.other");
  const text = useText(invited ? "coop_trade.invited" : "coop_trade.asking", { name });
  return (
    <AskBox
      look="trade-ask"
      answers={invited ? INVITED : ASKING}
      onCancel={invited ? refuse : cancel}
    >
      <p className="ask-line">{text}</p>
    </AskBox>
  );
}

/** The bag, what the player gives and the two buttons, with a cursor over what they have. */
function useTrade(open: boolean) {
  const bag = useBag(useSetting("coop_trade.bag_count") ?? 0);
  const own = useOffer("own", useSetting("coop_trade.own_count") ?? 0);
  const ready = useSetting("coop_trade.own_confirmed") === true;
  const complete = useSetting("coop_trade.can_confirm") === true;
  const canConfirm = ready || complete;
  const cursors = {
    bag: useCursor(bag.length, BAG_ROWS),
    own: useCursor(own.length, OFFER_ROWS),
    actions: useCursor(ACTIONS, ACTIONS),
  };
  const [wanted, setColumn] = useState<Column>("bag");
  const sizes = { bag: bag.length, own: own.length, actions: ACTIONS };
  const column = sizes[wanted] > 0 ? wanted : bag.length > 0 ? "bag" : "actions";

  const confirm = () => {
    if (open && canConfirm) send("coop_trade_confirm", !ready);
  };
  const pick: Readonly<Record<Column, (at: number) => void>> = {
    bag: (at) => {
      const item = bag[at];
      if (open && item?.tradeable) send("coop_trade_add", item.id);
    },
    own: (at) => {
      const item = own[at];
      if (open && item) send("coop_trade_take", item.id);
    },
    actions: (at) => (at === 0 ? confirm() : open && cancel()),
  };
  const press = (to: Column) => (at: number) => {
    setColumn(to);
    cursors[to].pick(at);
    pick[to](at);
  };
  const turn = (by: number) => {
    const filled = COLUMNS.filter((name) => sizes[name] > 0);
    const next = filled[(filled.indexOf(column) + by + filled.length) % filled.length];
    if (!next || next === column) return;
    setColumn(next);
    cue("move");
  };

  useStep((step) => {
    if (!open) return;
    if (step === "cancel") cancel();
    else if (step === "left" || step === "right") turn(step === "left" ? -1 : 1);
    else if (step === "tab_next") confirm();
    else if (step === "confirm") pick[column](cursors[column].at);
    else cursors[column].move(step);
  });
  const isAt = (name: Column, at: number) => open && column === name && cursors[name].at === at;
  return { bag, own, ready, canConfirm, cursors, isAt, press };
}

function bagLook({ offered, tradeable, count }: BagItem, at: boolean): string {
  const looks = [
    "pickable",
    offered && "offered",
    !tradeable ? "locked" : count <= 0 && "spent",
    at && "at",
  ];
  return looks.filter(Boolean).join(" ");
}

function TradeWindow({ open }: { open: boolean }) {
  const { bag, own, ready, canConfirm, cursors, isAt, press } = useTrade(open);
  const their = useOffer("their", useSetting("coop_trade.their_count") ?? 0);
  const theirReady = useSetting("coop_trade.their_confirmed") === true;
  const name = usePlayerName("coop_trade.other");
  const titles = {
    window: useText("coop_trade.title", { name }),
    bag: useText("coop_trade.your_bag"),
    own: useText("coop_trade.your_offer"),
    their: useText("coop_trade.their_offer", { name }),
  };
  const help = useText("coop_trade.help", {
    add: "{prompt:confirm}",
    ready: "{prompt:tab_next}",
    cancel: "{prompt:cancel}",
  });
  const { top } = cursors.bag;
  const [pressBag, pressOwn, pressAction] = [press("bag"), press("own"), press("actions")];
  return (
    <div className="coop-box swap-window">
      <p className="coop-title swap-title">{titles.window}</p>
      <div className="swap-columns">
        <TradeColumn title={titles.bag} none="coop_trade.empty_bag" empty={bag.length === 0}>
          {top > 0 && <MoreRows to="up" />}
          {bag.slice(top, top + BAG_ROWS).map((item, row) => (
            <TradeRow
              key={item.id}
              item={item}
              look={bagLook(item, isAt("bag", top + row))}
              onPress={() => pressBag(top + row)}
            />
          ))}
          {top + BAG_ROWS < bag.length && <MoreRows to="down" />}
        </TradeColumn>
        <TradeColumn title={titles.own} none="coop_trade.nothing" empty={own.length === 0}>
          {own.map((item, at) => (
            <TradeRow
              key={item.id}
              item={item}
              look={`pickable ${isAt("own", at) ? "at" : ""}`}
              onPress={() => pressOwn(at)}
            />
          ))}
          <TradeState ready={ready} trading={!open} />
        </TradeColumn>
        <TradeColumn title={titles.their} none="coop_trade.nothing" empty={their.length === 0}>
          {their.map((item) => (
            <TradeRow key={item.id} item={item} />
          ))}
          <TradeState ready={theirReady} trading={!open} />
        </TradeColumn>
      </div>
      <div className="coop-buttons swap-actions">
        <CoopButton
          text={ready ? "coop_trade.unconfirm" : "coop_trade.confirm"}
          look={`${ready ? "ready" : ""} ${open && canConfirm ? "" : "off"}`}
          at={isAt("actions", 0)}
          onPress={() => pressAction(0)}
        />
        <CoopButton
          text="coop_trade.cancel"
          look={open ? "" : "off"}
          at={isAt("actions", 1)}
          onPress={() => pressAction(1)}
        />
      </div>
      <div className="coop-help swap-help">
        <PromptedText text={help} />
      </div>
    </div>
  );
}

/** A trade of items with another player: the question, then what each one gives. */
export function CoopTrade() {
  const shown = useSetting("coop_trade.shown") === true;
  const phase = useSetting("coop_trade.phase") ?? "";
  if (!shown) return null;
  if (phase === "asking" || phase === "invited") return <TradeAsk invited={phase === "invited"} />;
  return phase === "open" || phase === "executing" ? <TradeWindow open={phase === "open"} /> : null;
}
