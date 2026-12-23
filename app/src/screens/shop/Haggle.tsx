import { useEffect } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Key } from "../../parts/Prompt";
import { Shade } from "../../parts/Shade";
import { useRows } from "../../parts/use-rows";
import "../../styles/haggle.css";
import { HaggleCustomer } from "./HaggleCustomer";
import { HaggleRows, PRICES } from "./HaggleRows";

const DARK = 0.82;
const CLEAR = 0.25;

function useNextMark(): string {
  const tally = Math.floor(useSetting("shop_haggle.tally") ?? 0);
  const joins = Math.floor(useSetting("shop_haggle.joins") ?? 0);
  const bonus = Math.floor(useSetting("shop_haggle.bonus") ?? 0);
  const toJoin = useText("shop_job.haggle.next_joins", { tally: joins });
  const toBonus = useText("shop_job.haggle.next_bonus", { tally: bonus });
  if (tally < joins) return toJoin;
  return bonus > 0 && tally < bonus ? toBonus : "";
}

function Head() {
  const customer = {
    number: Math.floor(useSetting("shop_haggle.customer") ?? 0),
    total: Math.floor(useSetting("shop_haggle.customers") ?? 0),
  };
  const sold = {
    tally: Math.floor(useSetting("shop_haggle.tally") ?? 0),
    goal: Math.floor(useSetting("shop_haggle.goal") ?? 0),
  };
  return (
    <div className="haggle-head">
      <span className="haggle-title">{useText("shop_job.haggle.title", customer)}</span>
      <span className="haggle-tally">{useText("shop_job.haggle.tally", sold)}</span>
      <span className="haggle-next">{useNextMark()}</span>
      <button className="haggle-rules" tabIndex={-1} onClick={() => send("shop_job_rules", "")}>
        <Key action="menu" />
        <span>{useText("shop_job.haggle.rules")}</span>
      </button>
    </div>
  );
}

/** The price to start on: the regular one, or the next that was not offered yet. */
function useFirstPrice(): string {
  const offered = usePlaces("shop_haggle.row.<n>.offered");
  const regular = Math.floor(useSetting("shop_haggle.regular_level") ?? 0);
  const levels = Array.from({ length: PRICES }, (_, step) => (regular + step) % PRICES);
  return `price-${levels.find((level) => !offered.on(`${level}`)) ?? regular}`;
}

/** The price to ask a customer of the shop job. */
export function Haggle() {
  const first = useFirstPrice();
  const rows = useRows(first);
  const talked = useSetting("shop_haggle.talked") === true;
  const canTalk = useSetting("shop_haggle.can_talk") === true;
  const customer = useSetting("shop_haggle.customer") ?? 0;
  useEffect(() => rows.focus(first), [customer]);
  useStep((step) => {
    if (step === "menu") send("shop_job_rules", "");
  });
  return (
    <>
      <Shade look="haggle-scrim" from={DARK} to={CLEAR} />
      <div className="haggle">
        <Head />
        <div className="haggle-body">
          <HaggleCustomer />
          <div className="haggle-table" data-focus-wrap="vertical">
            <HaggleRows rows={rows} />
            <div className="haggle-actions">
              <Entry
                id="haggle-talk"
                look={`haggle-action ${canTalk ? "" : "unable"}`}
                text={talked ? "shop_job.haggle.talked" : "shop_job.haggle.talk"}
                focus={rows.row("haggle-talk")}
                onChoose={() => canTalk && send("shop_haggle_talk", "")}
              />
              <Entry
                id="haggle-dismiss"
                look="haggle-action"
                text="shop_job.haggle.dismiss"
                focus={rows.row("haggle-dismiss")}
                onChoose={() => send("shop_haggle_dismiss", "")}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
