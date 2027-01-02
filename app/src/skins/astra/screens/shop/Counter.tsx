import bits from "../../../../assets/market/bits.png";
import { useSetting } from "../../../../contract/game";
import type { Good, Shop } from "../../../../contract/screens/shop_menu";
import { useText } from "../../../../contract/text";
import { useDescription } from "../../../../parts/DescriptionBox";
import { FitText } from "../../../../parts/FitText";
import { useRows } from "../../../../parts/use-rows";
import { ItemIcon } from "../parts/ItemIcon";
import { useShopText } from "./texts";

const ICON = 88;
const NAME = { room: 286, size: 31 };
const BUTTON = { room: 170, size: 26 };
const CONFIRM = "confirm";

/** The one chosen, large, over what it costs. Until it is picked, it tells what a single one would. */
export function Counter({ shop, good }: { shop: Shop; good: Good | undefined }) {
  if (!good) return <div className="astra-counter" />;
  const live = shop.stage === "amount";
  return (
    <div className="astra-counter">
      <About key={good.name} shop={shop} good={good} />
      {good.enabled ? (
        <Dealing shop={shop} good={good} live={live} />
      ) : (
        <Refused {...{ shop, good }} />
      )}
    </div>
  );
}

function About({ shop, good }: { shop: Shop; good: Good }) {
  const extras = useSetting("shop_extras") === true;
  const name = useText(good.name);
  const price = useText("shop.price", { price: good.price });
  const owned = useText("shop.owned", { owned: good.owned });
  const text = useDescription(good.description, good.species);
  return (
    <div className="astra-counter-about">
      <div className="astra-counter-top">
        <div className="astra-counter-icon">
          <ItemIcon name={good.name} size={ICON} />
        </div>
        <div className="astra-counter-words">
          <div className="astra-counter-name">
            <FitText text={name} room={NAME.room} size={NAME.size} />
          </div>
          <div className="astra-counter-facts">
            <span className="astra-counter-price">{price}</span>
            {extras && (
              <span key={good.owned} className="astra-counter-owned">
                {owned}
              </span>
            )}
          </div>
        </div>
      </div>
      <span className="astra-counter-text">
        {extras || shop.stage === "description" ? text : ""}
      </span>
    </div>
  );
}

function Refused({ shop, good }: { shop: Shop; good: Good }) {
  const short = useShopText("short", { bits: good.price - shop.money });
  const full = useShopText("full");
  const kept = useShopText("kept");
  const why = shop.trade === "sell" ? kept : good.price > shop.money ? short : full;
  return (
    <div className="astra-counter-deal">
      <span className="astra-counter-refused">{why}</span>
    </div>
  );
}

interface DealingProps {
  shop: Shop;
  good: Good;
  live: boolean;
}

function Dealing({ shop, good, live }: DealingProps) {
  const { trade, money, deal, change, most } = shop;
  const extras = useSetting("shop_extras") === true;
  const rows = useRows(CONFIRM, live);
  const { value, max, step } = live ? deal : { value: 1, max: 1, step: deal.step };
  const [total, left] = live
    ? [deal.total, deal.moneyAfter]
    : [good.price, trade === "buy" ? money - good.price : money + good.price];
  const [least, all] = [value <= 1, value >= max];
  const words = { total: useText("shop.total", { total }), most: useText("shop.max") };
  const after = useText("shop.money_after", { bits: left });
  const act = useText(trade === "buy" ? "shop.buy" : "shop.sell");
  const back = useText("shop.back");
  // The buttons are for the pointer: the keys have the same, and the focus stays on the one that closes the deal.
  const by = (word: string, off: boolean, run: () => void) => (
    <button
      className={`astra-counter-by ${off ? "off" : ""}`}
      tabIndex={-1}
      onClick={() => {
        if (live) run();
        rows.focus(CONFIRM);
      }}
    >
      {word}
    </button>
  );
  return (
    <div className={`astra-counter-deal ${live ? "live" : "resting"}`}>
      <div className="astra-counter-amount">
        {by(`−${step}`, least, () => change(-step))}
        {by("−", least, () => change(-1))}
        <div className="astra-counter-value">
          <span key={value} className="astra-counter-many">
            {String(value)}
          </span>
          {live && <span className="astra-counter-max">{`/ ${max}`}</span>}
        </div>
        {by("+", all, () => change(1))}
        {by(`+${step}`, all, () => change(step))}
        {by(words.most, all, most)}
      </div>
      <div className="astra-counter-total">
        <img className="astra-shop-coin" src={bits} />
        <span>{words.total}</span>
      </div>
      <span className="astra-counter-after">{extras ? after : ""}</span>
      <div className="astra-counter-buttons">
        <button
          className="astra-shop-button"
          {...rows.row(CONFIRM)}
          onClick={() => (live ? shop.confirm() : shop.pick(good))}
        >
          <FitText text={act} room={BUTTON.room} size={BUTTON.size} held="center" />
        </button>
        <button className="astra-shop-button plain" tabIndex={-1} onClick={shop.back}>
          <FitText text={back} room={BUTTON.room} size={BUTTON.size} held="center" />
        </button>
      </div>
    </div>
  );
}
